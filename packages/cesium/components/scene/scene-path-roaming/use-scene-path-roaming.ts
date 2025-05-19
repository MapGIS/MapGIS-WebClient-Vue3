import { reactive, toRefs, onUnmounted, computed, ref } from 'vue'
import type { SetupContext } from 'vue'
import type { ScenePathRoamingProps, ScenePathRoamingEmits } from './types'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { saveAs } from 'file-saver'

export const useScenePathRoaming = (
  props: ScenePathRoamingProps,
  emit: SetupContext<ScenePathRoamingEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive({
    commands: props.commands,
    paths: props.paths,
    models: props.models,
    // 当前模式：List、BaseEdit、ParamsEdit、Add
    mode: 'List',
    // 场景漫游基本信息
    basePathInfo: {
      name: undefined,
      tableColumns: [
        {
          title: '经度',
          dataIndex: 'x',
          align: 'center',
          ellipsis: true,
          scopedSlots: { customRender: 'x' }
        },
        {
          title: '纬度',
          dataIndex: 'y',
          align: 'center',
          ellipsis: true,
          scopedSlots: { customRender: 'y' }
        },
        {
          title: '高度',
          dataIndex: 'z',
          align: 'center',
          ellipsis: true,
          scopedSlots: { customRender: 'z' }
        },
        {
          title: '操作',
          dataIndex: 'operation',
          align: 'center',
          ellipsis: true,
          scopedSlots: { customRender: 'operation' },
          width: 60
        }
      ],
      coordinate: [],
      // 坐标编辑状态数据
      editCoordinates: {}
    },
    // 当前编辑的漫游路径id
    editPathId: undefined,
    // 当前编辑的漫游配置信息
    currentEditRoamingSetting: null,
    // 当前编辑的漫游路径基本信息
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

  // 当前绘制的路径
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

  // 默认使用的model
  const defualtModels = [
    {
      label: '人',
      value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/walk_man.glb`,
      firstPersonCameraFocusOffset: { offsetX: 1, offsetY: 0, offsetZ: 1 }
    },
    {
      label: '卡车',
      value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/CesiumMilkTruck.glb`,
      firstPersonCameraFocusOffset: { offsetX: 1, offsetY: 0, offsetZ: 1 }
    },
    {
      label: '飞机',
      value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/TravelPlane.glb`,
      firstPersonCameraFocusOffset: { offsetX: 58, offsetY: 0, offsetZ: 61 }
    },
    {
      label: '无',
      value: ''
    }
  ]

  // 默认使用的漫游配置
  const defaultRoamingSetting = {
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
  const uploadRoamingFileRef = ref(null)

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

  const showAddPath = computed(() => {
    return ['Add', 'BaseEdit'].includes(state.mode)
  })

  const showEditPath = computed(() => {
    return state.mode === 'ParamsEdit'
  })

  const playTitle = computed(() => {
    const { isStartRoaming, isPauseRoaming } = state
    if (!isStartRoaming) {
      return '开始'
    } else {
      return isPauseRoaming ? '继续' : '暂停'
    }
  })

  // 如果外部传入的模型为空，则创建一个默认的模型列表
  if (!state.models || state.models.length === 0) {
    // 初始化默认的模型列表
    state.models = defualtModels
  }

  onUnmounted(() => {
    clear()
  })

  function importPath() {
    uploadRoamingFileRef.value.click()
  }

  function beforeImageUpload(file) {
    const reader = new FileReader()
    reader.readAsText(file)
    reader.onload = () => {
      const data = reader.result
      updatePaths(data)
    }
    return false
  }

  function updatePaths(data) {
    const pathData = JSON.parse(data)?.pathData
    if (pathData) {
      pathData.forEach(path => {
        const index = state.paths.findIndex(item => item.id === path.id)
        if (index > -1) {
          state.paths.splice(index, 1, path)
        } else {
          state.paths.push(path)
        }
      })
    }
  }

  function exportPath() {
    const { paths } = state
    if (paths && paths.length > 0) {
      const exportPaths = {
        pathData: paths,
        version: 1.0 // 添加版本1.0标识
      }
      const pathJson = JSON.stringify(exportPaths)
      const datetime = Date.now()
      const blob = new Blob([pathJson], {
        type: 'application/json;charset=utf-8'
      })
      saveAs(blob, `pathJson_${datetime}.json`)
    }
  }

  function handleCommandClick(action) {
    action()
  }

  function addPath() {
    const { basePathInfo } = state
    basePathInfo.name = `路线${_getPathId()}`
    state.mode = 'Add'
  }

  function onPathRoamingEdit(item) {
    const { params, baseInfo } = item
    state.currentEditRoamingSetting = params
    state.currentEditRoamingBaseInfo = baseInfo
    baseInfo.coordinate.forEach(coord => {
      const { x, y, z } = coord
      linePoints.push(...[x, y, z])
    })
    _createRoad(true)
    state.mode = 'ParamsEdit'
  }

  function handleReturnPathList() {
    const { mode } = state
    switch (mode) {
      case 'Add':
      case 'BaseEdit':
        onAddPathCancel()
        break
      case 'ParamsEdit':
        onRoamingParamsEditCancel()
        break
      default:
        break
    }
  }

  function pickRoamingCoordinate() {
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
        basePathInfo.coordinate.push({
          id,
          x: lonDegree,
          y: latDegree,
          z: height,
          editable: false
        })
        linePoints.push(...[lonDegree, latDegree, height])

        if (basePathInfo.coordinate.length > 1) {
          _removeRoad()
          _createRoad()
        }
        _drawRoadPoint(id, [lonDegree, latDegree, height])
      }
    })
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
    } = state.currentEditRoamingSetting

    const { coordinate } = state.currentEditRoamingBaseInfo
    const positions = _getPathRoamingPositions(coordinate, elevationType, exHeight)

    const options = {
      // 速度由km/h转为m/s
      speed: (speed * 0.28).toFixed(2),
      exHeight: elevationType === 'addition' ? exHeight : 1,
      heading: Cesium.Math.toRadians(heading),
      pitch: Cesium.Math.toRadians(pitch),
      animationType,
      isLoop,
      showPath,
      showInfo,
      modelHeading,
      modelPitch,
      modelRoll,
      modelUrl,
      model: {
        scale: modelScale,
        //固定大小设为0
        minimumPixelSize: 0
      },
      interpolationAlgorithm: Cesium[interpolationAlgorithm],
      range,
      positions: Cesium.Cartesian3.fromDegreesArrayHeights(positions),
      modelOffset,
      firstPersonCameraFocusOffset
    }
    if (animationType === 2) {
      options.firstPersonCameraFocusOffset = firstPersonCameraFocusOffset
    }
    // 创建场景漫游工具对象
    scenePathRoamingTool = new zondy.cesium.AnimationTool(viewer, options)
  }

  function _getPathRoamingPositions(coordinate, elevationType, exHeight) {
    let positions
    const deepCopyCoordinate = JSON.parse(JSON.stringify(coordinate))
    if (coordinate[0] instanceof Object) {
      positions = deepCopyCoordinate.flatMap(t => [t.x, t.y, elevationType === 'addition' ? t.z : exHeight]).flat()
    } else {
      positions =
        elevationType === 'addition' ? deepCopyCoordinate : _getAbsolutePositions(deepCopyCoordinate, exHeight)
    }
    return positions
  }

  function _getAbsolutePositions(coordinate, exHeight) {
    for (let i = 2; i < coordinate.length; i += 3) {
      coordinate[i] = exHeight
    }
    return coordinate
  }

  function onAnimationTypeChange(animationType) {
    _setRoamingSettingParam('animationType', animationType)
    _setCurrentAnimationTypeRange(animationType)
  }

  function _setCurrentAnimationTypeRange(animationType) {
    let range
    switch (animationType) {
      case 3:
        range = 200
        break
      case 2:
        range = 10
        break
      default:
        range = 1
        break
    }
    state.currentEditRoamingSetting.range = range
    _setRoamingSettingParam('range', range)
  }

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
   * 移除当前绘制的路径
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
    basePathInfo.coordinate.forEach(item => {
      _removeRoadPointById(item.id)
    })
  }

  function _removeRoadPointById(id: string) {
    viewer.entities.removeById(id)
  }

  function handlePathEditClick(item) {
    const { id, baseInfo } = item
    const basePathInfo = JSON.parse(JSON.stringify(baseInfo))
    state.basePathInfo = Object.assign(state.basePathInfo, basePathInfo)
    state.editPathId = id
    basePathInfo.coordinate.forEach(coord => {
      const { id, x, y, z } = coord
      _drawRoadPoint(id, [x, y, z])
      linePoints.push(...[x, y, z])
    })
    _createRoad(true)
    state.mode = 'BaseEdit'
  }
  function handlePathDeleteClick(item) {
    const { id } = item
    state.paths = state.paths.filter(path => path.id !== id)
  }

  function handlePathPositionEditClick(item) {
    const { basePathInfo } = state
    basePathInfo.editCoordinates[item.id] = { ...item }
    item.editable = true
  }

  function handlePathPositionDeleteClick(item) {
    const { basePathInfo } = state
    const { id } = item
    // 查找linePoints中需要删除的开始下标
    let startIndex = basePathInfo.coordinate.findIndex(coord => coord.id == id)
    // 删除basePathInfo中记录的数据
    basePathInfo.coordinate.splice(startIndex, 1)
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

  function handlePathPositionEditSaveClick(item) {
    const { basePathInfo } = state
    const { id } = item
    // 获取编辑后的对象
    const editCoordinate = basePathInfo.editCoordinates[id]
    const { x, y, z } = editCoordinate
    // 根据id查找basePathInfo.coordinate中对应数据的下标
    let startIndex = basePathInfo.coordinate.findIndex(coord => coord.id == id)
    // 替换编辑后coordinate的对象
    basePathInfo.coordinate.splice(startIndex, 1, editCoordinate)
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

  function handlePathPositionEditCloseClick(item) {
    const { basePathInfo } = state
    const { id } = item
    // 移除editCoordinates
    delete basePathInfo.editCoordinates[id]
    item.editable = false
  }

  function onAddPathCancel() {
    // 清除绘制工具
    if (drawTool) {
      drawTool.stopDrawing()
      drawTool = null
    }
    // 清除绘制的路径点
    _removeRoadPoint()
    // 清除绘制的路径线
    _removeRoad()
    // 清除绘制的基本信息
    _restBasePathInfo()
    // 清除绘制点的点位记录
    linePoints = []
    state.mode = 'List'
    state.editPathId = undefined
  }

  function onAddPathOk() {
    const { mode } = state
    switch (mode) {
      case 'Add':
        _addPath()
        break
      case 'BaseEdit':
        _editPath()
        break
      default:
        break
    }
    onAddPathCancel()
  }

  function onRoamingParamsEditCancel() {
    // 清除绘制的路径线
    _removeRoad()
    _removeScenePathRoamingTool()
    linePoints = []
    state.currentEditRoamingBaseInfo = null
    state.currentEditRoamingSetting = null
    state.isStartRoaming = false
    state.isPauseRoaming = false
    state.mode = 'List'
  }

  function _addPath() {
    const { basePathInfo, paths } = state
    const setting = JSON.parse(JSON.stringify(defaultRoamingSetting))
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

    const pathId = _getPathId()
    const pathPositions = basePathInfo.coordinate
      .map(item => {
        return [item.x, item.y, item.z]
      })
      .reduce(function (a, b) {
        return a.concat(b)
      })

    const baseInfo = JSON.parse(JSON.stringify(basePathInfo))
    // 处理多余字段
    delete baseInfo.tableColumns
    delete baseInfo.editCoordinates

    const path = {
      id: pathId,
      path: pathPositions,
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
    const { basePathInfo, paths, editPathId } = state
    const targetPath = paths.find(item => item.id === editPathId)
    targetPath.baseInfo = JSON.parse(JSON.stringify(basePathInfo))
  }

  /**
   * 重置场景漫游添加基本数据信息
   */
  function _restBasePathInfo() {
    const { basePathInfo } = state
    basePathInfo.name = undefined
    basePathInfo.coordinate = []
    basePathInfo.editCoordinates = {}
  }

  /**
   * 计算漫游路线数据的id
   * @returns 当前添加路径的id
   */
  function _getPathId() {
    const { paths } = state
    let pathId = 1
    if (paths.length > 0) {
      const pathIds = paths
        .map((item, index) => {
          return item.id || index + 1
        })
        .sort((a, b) => {
          return a - b
        })
      pathId = +pathIds[pathIds.length - 1] + 1
    }
    return pathId
  }

  function onModelChange(_value, option) {
    const { firstPersonCameraFocusOffset } = option
    const { currentEditRoamingSetting } = state
    currentEditRoamingSetting.firstPersonCameraFocusOffset = { ...firstPersonCameraFocusOffset }
    _setRoamingSettingParam('firstPersonCameraFocusOffset', firstPersonCameraFocusOffset)
  }

  function _setRoamingSettingParam(key, value) {
    if (scenePathRoamingTool) {
      const paramKey = key.split('.')
      if (paramKey.length > 1) {
        scenePathRoamingTool[paramKey[0]][paramKey[1]] = value
      } else {
        scenePathRoamingTool[key] = value
      }
    }
  }

  function roamingSettingParamChange(value, key) {
    _setRoamingSettingParam(key, value)
  }

  async function onExecuteRoaming() {
    const { isStartRoaming, isPauseRoaming } = state
    if (!isStartRoaming) {
      _removeRoad()
      _createScenePathRoamingTool()
      scenePathRoamingTool.start()
      state.isStartRoaming = true
      state.isPauseRoaming = false
    } else {
      _setRoamingSettingParam('pause', !isPauseRoaming)
      state.isPauseRoaming = !state.isPauseRoaming
    }
  }
  function onStopRoaming() {
    const { isStartRoaming } = state
    if (isStartRoaming) {
      _removeScenePathRoamingTool()
    }
    state.isStartRoaming = false
    state.isPauseRoaming = false
    // 停止漫游后显示路线
    _createRoad(true)
  }

  function _removeScenePathRoamingTool() {
    if (scenePathRoamingTool) {
      scenePathRoamingTool.stop()
      scenePathRoamingTool = null
    }
  }

  function getPaths() {
    return state.paths
  }

  function clear() {
    onAddPathCancel()
    onRoamingParamsEditCancel()
  }

  return {
    ...toRefs(state),
    toolbarCommands,
    showPathList,
    showAddPath,
    showEditPath,
    playTitle,
    pagination,
    uploadRoamingFileRef,
    emptyImage,
    handleCommandClick,
    addPath,
    onPathRoamingEdit,
    handleReturnPathList,
    pickRoamingCoordinate,
    handlePathEditClick,
    handlePathDeleteClick,
    handlePathPositionEditClick,
    handlePathPositionDeleteClick,
    handlePathPositionEditSaveClick,
    handlePathPositionEditCloseClick,
    onAddPathCancel,
    onAddPathOk,
    onModelChange,
    onExecuteRoaming,
    onStopRoaming,
    roamingSettingParamChange,
    onAnimationTypeChange,
    beforeImageUpload,
    getPaths,
    clear
  }
}
