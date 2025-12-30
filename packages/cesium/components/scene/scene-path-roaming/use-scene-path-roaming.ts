import { reactive, toRefs, onUnmounted, computed, ref, onDeactivated, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { ScenePathRoamingProps, ScenePathRoamingEmits } from './types'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { saveAs } from 'file-saver'
import useClipboard from 'vue-clipboard3'

export const useScenePathRoaming = (
  props: ScenePathRoamingProps,
  emit: SetupContext<ScenePathRoamingEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { toClipboard } = useClipboard()

  // 状态数据
  const state = reactive({
    commands: props.commands,
    paths: _addPathAttributes(props.paths),
    models: props.models,
    // 当前模式：List、PathEdit、ParamsEdit、Add
    mode: 'List',
    // 场景漫游基本信息
    basePathInfo: {
      name: undefined,
      tableColumns: [
        {
          title: '经度',
          dataIndex: 'x',
          align: 'left',
          ellipsis: true,
          scopedSlots: { customRender: 'x' },
          width: 80
        },
        {
          title: '纬度',
          dataIndex: 'y',
          align: 'left',
          ellipsis: true,
          scopedSlots: { customRender: 'y' },
          width: 80
        },
        {
          title: '高度',
          dataIndex: 'z',
          align: 'left',
          ellipsis: true,
          scopedSlots: { customRender: 'z' }
        },
        {
          title: '操作',
          dataIndex: 'operation',
          align: 'center',
          ellipsis: true,
          scopedSlots: { customRender: 'operation' },
          width: 48,
          fixed: 'right'
        }
      ],
      coordinates: [],
      // 坐标编辑状态数据
      editCoordinates: {}
    },
    // 当前编辑的漫游路线id
    currentEditPathId: undefined,
    // 当前编辑的漫游参数
    currentEditRoamingParameters: null,
    // 当前编辑的漫游路线基本信息
    currentEditRoamingBaseInfo: null,
    // 是否开始漫游
    isStartRoaming: false,
    // 是否暂停漫游
    isPauseRoaming: false
  })

  // 绘制工具
  let drawTool = null

  // 绘制的点位信息
  let linePoints = []

  // 当前绘制的路线
  let currentDrawRoad = null

  // 场景漫游对象
  let scenePathRoamingTool = null

  // 默认展示的工具栏图标
  const defualtToolbarCommands = [
    {
      id: 'import',
      label: '导入',
      icon: 'mapgis-Import',
      action: importPath
    },
    {
      id: 'export',
      label: '导出',
      icon: 'mapgis-export',
      action: exportPath
    }
  ]

  // 默认使用的漫游参数
  const defaultRoamingParameters = {
    speed: 10,
    elevationType: 'addition',
    exHeight: 1,
    heading: 90,
    pitch: 0,
    range: 1,
    animationType: 1,
    interpolationAlgorithm: 'LagrangePolynomialApproximation',
    isLoop: true,
    showPath: true,
    showInfo: true,
    modelUrl: '',
    modelScale: 1,
    modelHeading: 0,
    modelPitch: 0,
    modelRoll: 0,
    modelOffset: {
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0
    },
    firstPersonCameraFocusOffset: {
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0
    }
  }

  // 漫游路线坐标分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
    },
    buildOptionText: currentPageSize => {
      return `${currentPageSize.value}`
    },
    showSizeChanger: true,
    size: 'small',
    current: 1,
    pageSize: 10,
    hideOnSinglePage: false,
    showLessItems: true
  }

  // 文件上传dom
  const uploadPathRoamingFileRef = ref(null)

  const toolbarCommands = computed(() => {
    const { commands } = state
    return commands.map(command => {
      const defualtdefualt = defualtToolbarCommands.find(item => item.id === command.id)
      return defualtdefualt || command
    })
  })

  const showPathList = computed(() => {
    return state.mode === 'List'
  })

  const showPathEdit = computed(() => {
    return ['Add', 'PathEdit'].includes(state.mode)
  })

  const showRoamingEdit = computed(() => {
    return state.mode === 'RoamingEdit'
  })

  const pathCoordinates = computed(() => {
    return function (path) {
      // 复制坐标串到剪贴板
      const pathPositions = path.baseInfo.coordinates
        .map(item => {
          return [item.x, item.y, item.z]
        })
        .reduce(function (a, b) {
          return a.concat(b)
        })

      return pathPositions
    }
  })
  const playTitle = computed(() => {
    const { isStartRoaming, isPauseRoaming } = state

    if (!isStartRoaming) {
      return '开始'
    } else {
      return isPauseRoaming ? '继续' : '暂停'
    }
  })

  /**
   * 监听传入模型变化
   */
  watch(
    () => props.models,
    newVal => {
      if (Array.isArray(newVal)) {
        state.models = newVal
      }
    }
  )

  onUnmounted(() => {
    clear()
  })

  onDeactivated(() => {
    clearState()
  })

  function getPaths() {
    return _removePathAttributes(state.paths)
  }

  function clearState() {
    handleAddPathCancel()
    handleRoamingEditCancel()
  }

  function clear() {
    clearState()
    state.paths = []
  }

  /**
   * 导入路径漫游文件
   */
  function importPath() {
    uploadPathRoamingFileRef.value.click()
  }

  function onBeforePathUpload(file) {
    const reader = new FileReader()
    reader.readAsText(file)
    reader.onload = () => {
      const data = reader.result
      _updatePaths(data)
    }
    return false
  }

  /**
   * 导出路径漫游文件
   */
  function exportPath() {
    const { paths } = state
    if (paths && paths.length > 0) {
      const exportPaths = {
        pathList: _removePathAttributes(paths),
        version: '1.0' // 添加版本1.0标识
      }
      const pathJson = JSON.stringify(exportPaths)
      const datetime = Date.now()
      const blob = new Blob([pathJson], {
        type: 'application/json;charset=utf-8'
      })
      saveAs(blob, `pathJson_${datetime}.json`)
    }
  }

  /**
   * 处理命令
   *
   * @param action 命令
   */
  function handleCommandClick(action) {
    action()
  }

  /**
   * 添加路线
   */
  function addPath() {
    const { basePathInfo } = state

    basePathInfo.name = `路线${_getPathId()}`
    state.mode = 'Add'
  }

  /**
   * 点击路线，会复制坐标数据到剪贴板
   *
   * @param item 路线
   */
  function handlePathCoordinateClick(item) {
    const coordinates = pathCoordinates.value(item)
    toClipboard(coordinates.join())
  }

  /**
   * 点击路线进行漫游
   *
   * @param item 路线
   */
  function handlePathRoamingClick(item) {
    const { params, baseInfo } = item

    state.currentEditRoamingParameters = params
    state.currentEditRoamingBaseInfo = baseInfo
    baseInfo.coordinates.forEach(coord => {
      const { x, y, z } = coord
      linePoints.push(...[x, y, z])
    })

    // 创建道路绘制实体，展示在地图上
    _createRoad(true)

    // 进入漫游设置页面
    state.mode = 'RoamingEdit'
  }

  /**
   * 点击路线进行设置
   *
   * @param item 路线
   */
  function handlePathSettingClick(item) {
    const { id, baseInfo } = item
    const basePathInfo = JSON.parse(JSON.stringify(baseInfo))

    state.basePathInfo = Object.assign(state.basePathInfo, basePathInfo)
    state.currentEditPathId = id
    basePathInfo.coordinates.forEach(coord => {
      const { id, x, y, z } = coord
      _drawRoadPoint(id, [x, y, z])
      linePoints.push(...[x, y, z])
    })

    // 创建道路绘制实体，展示在地图上
    _createRoad(true)

    // 进入路线设置页面
    state.mode = 'PathEdit'
  }

  /**
   * 点击路线删除按钮，进行删除
   *
   * @param item 路线
   */
  function handlePathDeleteClick(item) {
    const { id } = item

    // 直接删除指定的路线
    state.paths = state.paths.filter(path => path.id !== id)
  }

  /**
   * 返回路线列表页面，并取消相关的路线设置和漫游设置
   */
  function handleReturnPathList() {
    const { mode } = state

    switch (mode) {
      case 'Add':
      case 'PathEdit':
        handleAddPathCancel()
        break
      case 'RoamingEdit':
        handleRoamingEditCancel()
        break
      default:
        break
    }
  }

  /**
   * 拾取路线点坐标
   */
  function handlePickPathCoordinate() {
    // 创建绘制对象
    if (!drawTool) {
      drawTool = new zondy.cesium.DrawElement(viewer)
    }

    const color = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
    drawTool.setGroundPrimitiveType('BOTH')
    drawTool.startDrawingMarker({
      color,
      addDefaultMark: false,
      callback: coord => {
        const { basePathInfo } = state
        // 获取当前坐标系标准
        const ellipsoid = viewer.scene.globe.ellipsoid
        // 根据坐标系标准，将笛卡尔坐标转换为地理坐标
        const cartographic = ellipsoid.cartesianToCartographic(coord.position)
        // 获取该位置的经纬度坐标和镜头高度
        const lonDegree = Cesium.Math.toDegrees(cartographic.longitude)
        const latDegree = Cesium.Math.toDegrees(cartographic.latitude)
        const height = parseFloat(cartographic.height.toFixed(3))
        const id = uuid()
        basePathInfo.coordinates.push({
          id,
          x: lonDegree,
          y: latDegree,
          z: height,
          editable: false
        })
        linePoints.push(...[lonDegree, latDegree, height])

        if (basePathInfo.coordinates.length > 1) {
          _removeRoad()
          _createRoad()
        }
        _drawRoadPoint(id, [lonDegree, latDegree, height])
      }
    })
  }

  /**
   * 编辑路线坐标点
   *
   * @param item 编辑的坐标点
   */
  function handlePathPositionEditClick(item) {
    const { basePathInfo } = state

    basePathInfo.editCoordinates[item.id] = { ...item }
    item.editable = true
  }

  /**
   * 点击删除路线坐标点
   *
   * @param item 删除的坐标点
   */
  function handlePathPositionDeleteClick(item) {
    const { basePathInfo } = state
    const { id } = item

    // 查找linePoints中需要删除的开始下标
    let startIndex = basePathInfo.coordinates.findIndex(coord => coord.id == id)
    // 删除basePathInfo中记录的数据
    basePathInfo.coordinates.splice(startIndex, 1)
    if (basePathInfo.editCoordinates[id]) {
      delete basePathInfo.editCoordinates[id]
    }

    // 删除linePoints中记录的数据
    startIndex = startIndex * 3
    linePoints.splice(startIndex, 3)

    // 删除绘制的点
    _removeRoadPointById(id)
    // 重新绘制路线
    _removeRoad()
    _createRoad()
  }

  /**
   * 保存编辑的坐标点
   *
   * @param item 保存的坐标点
   */
  function handlePathPositionEditSaveClick(item) {
    const { basePathInfo } = state
    const { id } = item

    // 获取编辑后的对象
    const editCoordinate = basePathInfo.editCoordinates[id]
    const { x, y, z } = editCoordinate
    // 根据id查找basePathInfo.coordinate中对应数据的下标
    let startIndex = basePathInfo.coordinates.findIndex(coord => coord.id == id)
    // 替换编辑后coordinate的对象
    basePathInfo.coordinates.splice(startIndex, 1, editCoordinate)

    // 替换linePoints中记录的数据
    startIndex = startIndex * 3
    linePoints.splice(startIndex, 3, x, y, z)

    // 重新绘制点
    _removeRoadPointById(id)
    _drawRoadPoint(id, [x, y, z])
    // 重新绘制路线
    _removeRoad()
    _createRoad()

    // 移除editCoordinates
    delete basePathInfo.editCoordinates[id]
    item.editable = false
  }

  /**
   * 坐标点编辑取消
   *
   * @param item 路线坐标点
   */
  function handlePathPositionEditCloseClick(item) {
    const { basePathInfo } = state
    const { id } = item

    // 移除editCoordinates
    delete basePathInfo.editCoordinates[id]
    item.editable = false
  }

  /**
   * 添加路径取消
   */
  function handleAddPathCancel() {
    // 清除绘制工具
    if (drawTool) {
      drawTool.stopDrawing()
      drawTool = null
    }

    // 清除绘制的路线点
    _removeRoadPoint()
    // 清除绘制的路线
    _removeRoad()
    // 清除绘制的基本信息
    _restBasePathInfo()

    // 清除绘制点的点位记录
    linePoints = []
    state.mode = 'List'
    state.currentEditPathId = undefined
  }

  function handleAddPathOk() {
    const { mode } = state
    switch (mode) {
      case 'Add':
        _addPath()
        break
      case 'PathEdit':
        _editPath()
        break
      default:
        break
    }
    handleAddPathCancel()
  }

  function handleAnimationTypeChange(animationType) {
    _updateRoamingParameter('animationType', animationType)
    _setCurrentAnimationTypeRange(animationType)
  }

  function handleModelChange(_value, option) {
    const { firstPersonCameraFocusOffset } = option
    const { currentEditRoamingParameters } = state

    currentEditRoamingParameters.firstPersonCameraFocusOffset = { ...firstPersonCameraFocusOffset }
    _updateRoamingParameter('firstPersonCameraFocusOffset', firstPersonCameraFocusOffset)
  }

  function handleRoamingParameterChange(key, value) {
    _updateRoamingParameter(key, value)
  }

  async function handleExecuteRoaming() {
    const { isStartRoaming, isPauseRoaming } = state

    if (!isStartRoaming) {
      // 开始漫游后不显示原始路线
      _removeRoad()

      // 创建漫游工具，由漫游工具通过插值形成路线
      _createScenePathRoamingTool()

      // 开始漫游
      scenePathRoamingTool.start()

      // 设置状态
      state.isStartRoaming = true
      state.isPauseRoaming = false
    } else {
      // 更新漫游参数
      _updateRoamingParameter('pause', !isPauseRoaming)

      // 调整漫游状态
      state.isPauseRoaming = !state.isPauseRoaming
    }
  }

  function handleStopRoaming() {
    const { isStartRoaming } = state

    if (isStartRoaming) {
      _removeScenePathRoamingTool()
    }

    // 设置状态
    state.isStartRoaming = false
    state.isPauseRoaming = false

    // 停止漫游后显示路线
    _createRoad(true)
  }

  function handleRoamingEditCancel() {
    // 清除绘制的路线线
    _removeRoad()
    _removeScenePathRoamingTool()

    linePoints = []
    state.currentEditRoamingBaseInfo = null
    state.currentEditRoamingParameters = null
    state.isStartRoaming = false
    state.isPauseRoaming = false
    state.mode = 'List'
  }

  function _addPath() {
    const { basePathInfo, paths } = state
    const setting = JSON.parse(JSON.stringify(defaultRoamingParameters))
    const {
      speed,
      elevationType,
      exHeight,
      heading,
      pitch,
      range,
      animationType,
      interpolationAlgorithm,
      isLoop,
      showPath,
      showInfo,
      firstPersonCameraFocusOffset,
      modelScale,
      modelOffset,
      modelHeading,
      modelPitch,
      modelRoll
    } = setting

    const pathId = uuid()

    const baseInfo = JSON.parse(JSON.stringify(basePathInfo))
    // 处理多余字段
    delete baseInfo.tableColumns
    delete baseInfo.editCoordinates

    const path = {
      id: pathId,
      baseInfo,
      params: {
        speed,
        elevationType,
        exHeight,
        heading,
        pitch,
        range,
        animationType,
        interpolationAlgorithm,
        isLoop,
        showPath,
        showInfo,
        modelUrl: '',
        firstPersonCameraFocusOffset,
        modelScale,
        modelOffset,
        modelHeading,
        modelPitch,
        modelRoll
      }
    }
    paths.push(path)
  }

  function _editPath() {
    const { basePathInfo, paths, currentEditPathId } = state
    const targetPath = paths.find(item => item.id === currentEditPathId)

    targetPath.baseInfo = JSON.parse(JSON.stringify(basePathInfo))
  }

  /**
   * 重置场景漫游添加基本数据信息
   */
  function _restBasePathInfo() {
    const { basePathInfo } = state

    basePathInfo.name = undefined
    basePathInfo.coordinates = []
    basePathInfo.editCoordinates = {}
  }

  /**
   * 计算漫游路线数据的id
   *
   * @returns 当前添加路线的id
   */
  function _getPathId() {
    const { paths } = state
    const pathId = paths.length + 1

    return pathId
  }

  function _updatePaths(data) {
    let pathList = JSON.parse(data)?.pathList

    // 填充必要属性
    pathList = _addPathAttributes(pathList)
    if (pathList) {
      pathList.forEach(path => {
        const index = state.paths.findIndex(item => item.id === path.id)
        if (index > -1) {
          state.paths.splice(index, 1, path)
        } else {
          state.paths.push(path)
        }
      })
    }
  }

  /**
   * 路线漫游结束后需要重置为初始状态
   */
  function _handlePathRoamingEnd(result) {
    if (state.currentEditRoamingParameters.isLoop) {
      return
    }

    if (result.remainDistance === 0) {
      handleStopRoaming()
    }
  }

  function _createScenePathRoamingTool() {
    const {
      speed,
      elevationType,
      exHeight,
      heading,
      pitch,
      range,
      animationType,
      interpolationAlgorithm,
      isLoop,
      showPath,
      showInfo,
      modelUrl,
      modelScale,
      modelHeading,
      modelPitch,
      modelRoll,
      firstPersonCameraFocusOffset,
      modelOffset
    } = state.currentEditRoamingParameters

    const { coordinates } = state.currentEditRoamingBaseInfo
    const positions = _getPathRoamingPositions(coordinates, elevationType, exHeight)

    const options = {
      // 漫游速度，单位米/秒，这里速度由km/h转为m/s
      speed: (speed * 0.28).toFixed(2),
      // 附加高程
      exHeight: elevationType === 'addition' ? exHeight : 0,
      // 航向角，转为弧度
      heading: Cesium.Math.toRadians(heading),
      // 俯仰角，转为弧度
      pitch: Cesium.Math.toRadians(pitch),
      // 1：跟随；2：锁定第一视角；3：上帝视角
      animationType,
      // 是否循环
      isLoop,
      // 是否显示路线 (默认不显示路线)
      showPath,
      // 是否显示提示信息
      showInfo,
      // 模型航向角
      modelHeading,
      // 模型俯仰角
      modelPitch,
      // 模型翻滚叫
      modelRoll,
      // 模型地址
      modelUrl,
      // 模型参数
      model: {
        // 模型缩放比例
        scale: modelScale,
        //固定大小设为0
        minimumPixelSize: 0
      },
      // 插值算法 默认拉格朗日 还有线性插值 Cesium.LinearApproximation(埃尔米特插值插值)Cesium.HermitePolynomialApproximation
      interpolationAlgorithm: Cesium[interpolationAlgorithm],
      // 相机距离，相机距离视点的距离，单位米。路径漫游时:跟随视角，上帝视角实时生效
      range,
      // 漫游路线点 初始化可以不设置 但一定要在开始前设置好
      positions: Cesium.Cartesian3.fromDegreesArrayHeights(positions),
      // 模型相对自身的平移值，单位为米。向前：offsetX；向左：offsetY；向上:offsetZ
      modelOffset,
      // 第一人称视角下，相机焦点的偏移值。向前：offsetX；向左：offsetY；向上:offsetZ
      firstPersonCameraFocusOffset,
      // 路线漫游回调
      callback: _handlePathRoamingEnd
    }

    // 锁定第一视角
    if (animationType === 2) {
      options.firstPersonCameraFocusOffset = firstPersonCameraFocusOffset
    }

    // 创建场景漫游工具对象
    scenePathRoamingTool = new zondy.cesium.AnimationTool(viewer, options)
  }

  function _getPathRoamingPositions(coordinates, elevationType, exHeight) {
    let positions
    const deepCopyCoordinates = JSON.parse(JSON.stringify(coordinates))

    if (coordinates[0] instanceof Object) {
      positions = deepCopyCoordinates.flatMap(t => [t.x, t.y, elevationType === 'addition' ? t.z : exHeight]).flat()
    } else {
      positions =
        elevationType === 'addition' ? deepCopyCoordinates : _getAbsolutePositions(deepCopyCoordinates, exHeight)
    }

    return positions
  }

  function _getAbsolutePositions(coordinates, exHeight) {
    for (let i = 2; i < coordinates.length; i += 3) {
      coordinates[i] = exHeight
    }
    return coordinates
  }

  function _setCurrentAnimationTypeRange(animationType) {
    let range

    switch (animationType) {
      // 上帝视角
      case 3:
        range = 200
        break
      // 锁定第一视角
      case 2:
        range = 10
        break
      // 跟随
      default:
        range = 1
        break
    }

    state.currentEditRoamingParameters.range = range
    _updateRoamingParameter('range', range)
  }

  /**
   * 创建绘制的路线
   *
   * @param flyTo 是否飞行至
   */
  function _createRoad(flyTo = false) {
    currentDrawRoad = viewer.entities.add({
      name: 'scence-roaming',
      polyline: {
        positions: Cesium.Cartesian3.fromDegreesArrayHeights(linePoints),
        width: 2,
        material: Cesium.Color.RED,
        clampToGround: false
      }
    })

    flyTo && viewer.flyTo(currentDrawRoad)
  }

  /**
   * 移除当前绘制的路线
   */
  function _removeRoad() {
    if (currentDrawRoad) {
      viewer.entities.remove(currentDrawRoad)
      currentDrawRoad = null
    }
  }

  function _drawRoadPoint(id: string, drawArr) {
    viewer.entities.add({
      id,
      position: Cesium.Cartesian3.fromDegrees(drawArr[0], drawArr[1], drawArr[2]),
      point: {
        pixelSize: 10,
        color: Cesium.Color.RED
      }
    })
  }

  function _removeRoadPoint() {
    const { basePathInfo } = state
    basePathInfo.coordinates.forEach(item => {
      _removeRoadPointById(item.id)
    })
  }

  function _removeRoadPointById(id: string) {
    viewer.entities.removeById(id)
  }

  function _updateRoamingParameter(key, value) {
    if (scenePathRoamingTool) {
      const paramKey = key.split('.')
      if (paramKey.length > 1) {
        scenePathRoamingTool[paramKey[0]][paramKey[1]] = value
      } else {
        scenePathRoamingTool[key] = value
      }
    }
  }

  function _removeScenePathRoamingTool() {
    if (scenePathRoamingTool) {
      scenePathRoamingTool.stop()
      scenePathRoamingTool = null
    }
  }

  /**
   * 移除路线中不需要的属性
   *
   * @param paths 路线列表
   */
  function _removePathAttributes(paths) {
    return paths.map(path => {
      const { id, baseInfo, params } = path
      const coordinates = baseInfo.coordinates.map(coordinate => {
        const { x, y, z } = coordinate
        return { x, y, z }
      })

      return {
        id,
        baseInfo: {
          ...baseInfo,
          coordinates
        },
        params
      }
    })
  }

  /**
   * 补充路线中需要的属性
   *
   * @param paths 路线列表
   */
  function _addPathAttributes(paths) {
    return paths.map(path => {
      const { id, baseInfo, params } = path
      const coordinates = baseInfo.coordinates.map(coordinate => {
        const { x, y, z } = coordinate
        const { id = uuid(), editable = false } = coordinate

        return { id, x, y, z, editable }
      })

      return {
        id,
        baseInfo: {
          ...baseInfo,
          coordinates
        },
        params
      }
    })
  }

  return {
    ...toRefs(state),
    toolbarCommands,
    showPathList,
    showPathEdit,
    showRoamingEdit,
    pathCoordinates,
    playTitle,
    pagination,
    uploadPathRoamingFileRef,
    emptyImage,
    getPaths,
    clearState,
    clear,
    handleCommandClick,
    handlePickPathCoordinate,
    handlePathRoamingClick,
    handlePathCoordinateClick,
    handlePathSettingClick,
    handlePathDeleteClick,
    addPath,
    handleReturnPathList,
    handlePathPositionEditClick,
    handlePathPositionDeleteClick,
    handlePathPositionEditSaveClick,
    handlePathPositionEditCloseClick,
    handleAddPathCancel,
    handleAddPathOk,
    handleAnimationTypeChange,
    handleModelChange,
    onBeforePathUpload,
    handleExecuteRoaming,
    handleStopRoaming,
    handleRoamingParameterChange
  }
}
