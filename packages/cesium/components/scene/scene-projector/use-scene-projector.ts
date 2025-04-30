import { reactive, toRefs, onUnmounted, computed, onMounted, nextTick } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneProjectorProps, SceneProjectorEmits } from './types'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useScene, useMouseEvent, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'

export const useSceneProjector = (props: SceneProjectorProps, emit: SetupContext<SceneProjectorEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { onClick, onMouseMove, onRightClick, clearAllEvents } = useMouseEvent()
  const {
    backupDepthTest,
    updateDepthTest,
    backupLogarithmicDepthBuffer,
    updateLogarithmicDepthBuffer,
    backupFarToNearRatio,
    updateFarToNearRatio,
    restoreDepthTest,
    restoreLogarithmicDepthBuffer,
    restoreFarToNearRatio
  } = useSceneState()

  // 状态数据
  const state = reactive({
    projectors: props.projectors,
    currentSelectedLayerId: props.defaultSelectedLayerId,
    maxProjectors: props.maxProjectors,
    disabledImageUrlInput: props.disabledImageUrlInput,
    modelUrl: props.modelUrl,
    modelScale: props.modelScale,
    modelOffset: props.modelOffset,
    // 当前模式：List、Edit、Add
    mode: '',
    // 添加的投放图层对象
    addProjectorLayerData: null,
    // 当前编辑图层的id
    editLayerId: undefined,
    // 当前编辑图层的name
    layerEditName: undefined,
    // 图层选择框是否打开标识
    showSelectOptions: false,
    // 是否开启批量操作
    batchOperation: false,
    // 当前勾选投放图层内的投放视频
    currentSelectedProjectors: [],
    // 批量操作是否全部勾选
    allSelect: false,
    // 当前编辑的投放视频
    currentProjectorData: null,
    // 预览区域设置参数
    previewContainer: {
      // dom id
      videoContainerId: 'projector-video-container',
      width: '100%',
      height: 200
    },
    // 当前投放数量
    putProjectorNum: 0,
    // 是否隐藏select组件的下拉列表
    hideSelectOptions: false
  })

  // 当前是否为添加图层状态
  let isAddLayer = false

  // 拾取添加提示
  let tooltip = null

  // 视频投放实例化对象存储对象
  const sceneProjectorInstanceMap = {}

  // 视频投放相机模型对象存储对象
  const sceneProjectorCameraModelMap = {}

  // 视频投放根据投放id进行video标签创建的存储对象
  const projectorVideoDomMap = {}

  // graphics存储对象
  const graphicsMap = {}

  // 当前视频投放对象
  let sceneProjectorInstance = null

  let sceneProjectorCameraModel = null

  let graphicsLayer = null

  // 绘制工具
  let drawTool = null

  // 投放视频默认参数
  const defaultProjectorParameters = {
    // 视频投放唯一id
    id: uuid(),
    // 视频投放名称
    name: 'newProjector',
    // 视频投放描述
    description: undefined,
    // 视频是否投放
    isProjected: false,
    // 投放类型 视频/图片
    projectorType: 'video',
    // 图片地址
    image: undefined,
    // 视频地址信息
    videoSource: {
      // 协议类型
      protocol: 'mp4',
      // 视频地址
      videoUrl: undefined
    },
    // 投放方式
    renderType: 0,
    // 相机位置
    cameraPosition: {
      x: 0,
      y: 0,
      z: 0
    },
    // 相机角度
    orientation: {
      heading: 0,
      pitch: 0,
      roll: 0
    },
    // 水平视角
    horizontAngle: 20,
    // 垂直视角
    verticalAngle: 20,
    // 渲染通道
    pass: Cesium.Pass.ANALYSIS,
    // 视锥体是否显示
    hintLineVisible: true,
    // 绘制投放区域方式下存储的绘制点位坐标
    areaCoords: [],
    areaType: undefined,
    // 是否贴场景选择
    heightReference: 2,
    // 离地高度 在heightReference值为1时使用
    offsetHeight: 5
  }

  // 分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
      _resetOperations()
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
      _resetOperations()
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

  const showAddLayerModal = computed(() => {
    return state.addProjectorLayerData
  })
  const currentSelectedLayerProjectorList = computed(() => {
    const target = state.projectors.find(item => item.id === state.currentSelectedLayerId)
    return target ? target.projectorList : []
  })

  const parametersVisible = computed(() => {
    return state.mode === 'Edit' || state.mode === 'Add'
  })

  const isAddMode = computed(() => {
    return state.mode === 'Add'
  })

  const isEditMode = computed(() => {
    return state.mode === 'Edit'
  })

  const isSelectedProjectorValid = computed(() => {
    return state.currentSelectedProjectors.length > 0
  })

  const isProjectorSelected = computed(() => {
    return function (projector) {
      return state.currentSelectedProjectors.find(item => item.id === projector.id) !== undefined
    }
  })

  const showPreviewDataEmptyImage = computed(() => {
    const { currentProjectorData } = state
    return currentProjectorData?.projectorType === 'video'
      ? !currentProjectorData?.videoSource?.videoUrl
      : !currentProjectorData?.image
  })

  const showMaximumConfirm = computed(() => {
    return function (projector) {
      const { putProjectorNum, maxProjectors } = state
      return putProjectorNum >= maxProjectors && !projector.isProjected
    }
  })

  const showMaximumConfirmContent = computed(() => {
    const { putProjectorNum, maxProjectors } = state
    const putNum = maxProjectors - putProjectorNum > 0 ? maxProjectors - putProjectorNum : 0
    const content = `最大投放数为${maxProjectors}，已投放${putProjectorNum},还可投放${putNum}`
    return content
  })

  // 判断视频路径是否完整，如果不完整不创建video对象
  const isFullVideoUrl = computed(() => {
    const {
      currentProjectorData: { videoSource }
    } = state
    return videoSource?.videoUrl?.endsWith(`.${videoSource.protocol}`)
  })

  onMounted(() => {
    _backupAndUpdateSceneState()
    // 初始化投放视频，刚开启视频投放组件时，如果传入的视频投放列表存在投放状态的视频，则开启该视频的投放
    initPutProjectors()
  })

  onUnmounted(() => {
    clear()
  })

  function initPutProjectors() {
    const { projectors } = state
    // 找到需要进行投放的列表
    let initProjectedList = []
    projectors.forEach(item => {
      const targetProjectList = item.projectorList.filter(projector => projector.isProjected)
      initProjectedList = initProjectedList.concat(targetProjectList)
    })
    for (let i = 0; i <= initProjectedList.length - 1; i++) {
      _initPutProjector(initProjectedList[i])
    }
  }

  function _initPutProjector(projector) {
    state.currentProjectorData = projector
    state.putProjectorNum++
    // 创建场景投放对象
    createSceneProjectorInstance()
    // 创建观察点相机对象
    if (state.currentProjectorData.renderType === 0) {
      createCameraModelInstance()
    }
    state.currentProjectorData = null
  }

  function _destroyPutProjectors() {
    const { projectors } = state
    // 找到需要取消投放的列表
    const projectedList = []
    projectors.forEach(item => {
      item.projectorList.forEach(projector => {
        if (projector.isProjected) {
          projectedList.push(projector.id)
        }
      })
    })
    _deleteSceneProjector(projectedList)
  }

  function getProjectors() {
    return state.projectors
  }

  function getCurrentSelectedLayerId() {
    return state.currentSelectedLayerId
  }

  function editLayer(id: string) {
    const target = state.projectors.find(item => item.id === id)
    state.layerEditName = target.name
    state.editLayerId = id
  }

  function deleteLayer(id: string) {
    state.projectors = state.projectors.filter(item => item.id !== id)
  }

  /**
   * 控制选择图层下拉选择框显示/隐藏事件
   */
  function showSelectOptionsChange() {
    const { editLayerId } = state
    state.hideSelectOptions = false
    // 当处于编辑状态时 不关闭下拉列表
    if (!editLayerId && !isAddLayer) {
      state.showSelectOptions = !state.showSelectOptions
    }
  }

  function onSelectOptionsChange() {
    if (!isAddLayer) {
      state.showSelectOptions = !state.showSelectOptions
    }
  }

  function onEditLayerOk(e: any) {
    e.stopPropagation()
    const { layerEditName, editLayerId } = state
    // layerEditName的值为空时不关闭编辑界面
    if (layerEditName !== undefined) {
      // 如果当前处于新增图层，则将isAddLayer状态重置
      if (isAddLayer) {
        // 将新增的图层放到末位
        state.addProjectorLayerData.name = layerEditName
        state.projectors.push(state.addProjectorLayerData)
        state.addProjectorLayerData = null
        state.showSelectOptions = false
        state.hideSelectOptions = true
        isAddLayer = !isAddLayer
      } else {
        const target = state.projectors.find(item => item.id === editLayerId)
        target.name = layerEditName
      }
      onEditLayerCancel(e)
    }
  }

  function onEditLayerCancel(e: any, closeDropdown = false) {
    e.stopPropagation()
    // 如果是新增图层进行取消
    if (isAddLayer) {
      state.addProjectorLayerData = null
      isAddLayer = !isAddLayer
    }
    if (closeDropdown) {
      state.showSelectOptions = false
      state.hideSelectOptions = true
    }
    state.editLayerId = undefined
    state.layerEditName = undefined
  }

  function addLayer() {
    // 处于投放编辑状态时不进行添加投放图层操作
    if (parametersVisible.value) {
      return
    }

    // 当前新增图层未结束时不进行新增操作
    if (!isAddLayer) {
      state.addProjectorLayerData = {
        id: uuid(),
        name: undefined,
        projectorList: []
      }
      // 打开select组件下拉列表
      state.showSelectOptions = true
      // 取消下拉列表的隐藏
      state.hideSelectOptions = false
      isAddLayer = !isAddLayer
    }
  }

  function _closeSelectOptions() {
    state.showSelectOptions = false
    isAddLayer = false
  }

  function handleBatchOperationChange() {
    _resetOperations()
  }

  function handleAllSelectChange(event) {
    if (event.target.checked) {
      // 全部选择
      state.currentSelectedProjectors = []
      state.currentSelectedProjectors.push(
        ...currentSelectedLayerProjectorList.value.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    } else {
      // 全部取消选择
      state.currentSelectedProjectors = []
    }
  }

  function _resetOperations(unRestcheckIds = []) {
    state.allSelect = false

    // 不取消批量操作的情况下，只移除当前投放列表的勾选，若其他投放列表有勾选的情况下不清除其他列表的勾选
    state.currentSelectedProjectors = state.currentSelectedProjectors.filter(item => unRestcheckIds.includes(item.id))
  }

  function handleProjectorOperationClick({ key }) {
    const { currentSelectedProjectors } = state
    // 获取当前批量操作的投放列表
    const allSelectProjectorIds = currentSelectedProjectors.map(item => item.id)
    let currentSelectedProjectorArr = currentSelectedLayerProjectorList.value.filter(item =>
      allSelectProjectorIds.includes(item.id)
    )
    switch (key) {
      case 'visible':
        // 获取当前需要投放的投放列表
        currentSelectedProjectorArr = currentSelectedProjectorArr.filter(item => !item.isProjected)
        break
      case 'invisible':
        // 获取当前取消投放的投放列表
        currentSelectedProjectorArr = currentSelectedProjectorArr.filter(item => item.isProjected)
        break
      default:
        break
    }
    for (let i = 0; i <= currentSelectedProjectorArr.length - 1; i++) {
      onPutProjector(currentSelectedProjectorArr[i])
    }
  }

  function handleBatchProjectorDeleteClick() {
    const { projectors, currentSelectedLayerId } = state
    // 防止出现删除最后一页后，页码不自动更新的情况，需要手动计算current的数据是否还有效
    // 如果当前页没有数据，则回退到前一页
    if (
      currentSelectedLayerProjectorList.value.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= currentSelectedLayerProjectorList.value.length
    ) {
      pagination.current -= 1
    }

    // 所有投放图层勾选的投放数据id
    const allSelectProjectorIds = state.currentSelectedProjectors.map(item => item.id)
    // 当前投放图层勾选的投放数据id
    const currentLayerSelectProjectorIds = []
    // 根据当前选择的投放图层id查找对应的投放图层
    const targetProjectLayer = projectors.find(item => item.id === currentSelectedLayerId)
    targetProjectLayer.projectorList = targetProjectLayer.projectorList.filter(item => {
      if (allSelectProjectorIds.includes(item.id)) {
        currentLayerSelectProjectorIds.push(item.id)
        return false
      }
      return true
    })
    // 清除处于投放状态的数据
    _deleteSceneProjector(currentLayerSelectProjectorIds)
    const unRestcheckIds = allSelectProjectorIds.filter(item => !currentLayerSelectProjectorIds.includes(item))
    _resetOperations(unRestcheckIds)
  }

  function onPutProjector(projector) {
    projector.isProjected = !projector.isProjected
    state.currentProjectorData = projector
    if (!projector.isProjected) {
      state.putProjectorNum--
      handleReturnProjectorList(false)
    } else {
      state.putProjectorNum++
      // 创建场景投放对象
      createSceneProjectorInstance()
      // 创建观察点相机对象
      if (state.currentProjectorData.renderType === 0) {
        createCameraModelInstance()
      }
    }
  }

  function handleProjectorSettingClick(projector) {
    addProjectorData('Edit', projector)
  }

  function handleProjectorDeleteClick(projector) {
    const { projectors, currentSelectedLayerId } = state
    // 查找当前投放图层
    const targetProjectLayer = projectors.find(item => item.id === currentSelectedLayerId)
    const { projectorList } = targetProjectLayer
    targetProjectLayer.projectorList = projectorList.filter(item => item.id !== projector.id)
    _deleteSceneProjector([projector.id])
  }

  function handleProjectorLocationClick(projector) {
    const { renderType, cameraPosition, orientation, areaCoords } = projector
    if (renderType === 0) {
      // 摄像头参数投放方式
      const destination = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
      viewer.camera.flyTo({
        destination,
        orientation: {
          heading: Cesium.Math.toRadians(orientation.heading), // 绕垂直于地心的轴旋转 ,相当于头部左右转
          pitch: Cesium.Math.toRadians(orientation.pitch), // 绕经度线旋转， 相当于头部上下
          roll: Cesium.Math.toRadians(orientation.roll) // 绕纬度线旋转 ，面对的一面顺时针转
        }
      })
    } else {
      // 绘制面投影方式绘制的区域存储为笛卡尔坐标
      const rectangle = new Cesium.Rectangle.fromCartesianArray(areaCoords)
      // 绘制投放方式下
      viewer.camera.flyTo({
        destination: rectangle
      })
    }
  }

  function handleProjectorSelectChange(projector, event) {
    const findIndex = state.currentSelectedProjectors.findIndex(item => item.id === projector.id)

    if (event.target.checked) {
      if (findIndex === -1) {
        state.currentSelectedProjectors.push(projector)
      }
    } else {
      if (findIndex !== -1) {
        state.currentSelectedProjectors.splice(findIndex, 1)
      }
    }
  }

  function addProjectorData(mode = 'Add', projectorParameters = defaultProjectorParameters) {
    const {
      isProjected,
      id,
      projectorType,
      videoSource: { protocol, videoUrl }
    } = projectorParameters
    // 处于配置页面时关闭投放图层的下拉列表
    _closeSelectOptions()
    state.mode = mode
    if (mode === 'Add') {
      // 对于默认参数defaultProjectorParameters，id初始化时已固定，新增时进行修改
      projectorParameters.id = uuid()
    } else {
      // 编辑时如果是资源路径是视频，将对于的dom节点放到对应的dom中
      if (projectorType === 'video') {
        const targetVideo = projectorVideoDomMap[id]
        const videoDom = targetVideo?.videoDom ? targetVideo?.videoDom : _createVideoElement(protocol, videoUrl, id)
        // 此时编辑页面还没有渲染完，无法找到dom对象，需要nextTick处理
        nextTick().then(() => _appendDomToProjectorVideoContainer(videoDom))
      }
    }
    state.currentProjectorData = JSON.parse(JSON.stringify(projectorParameters))
    // 如果处于投放状态不再创建，直接从对应的存储对象中获取
    if (isProjected) {
      // graphic对象不用处理，重新绘制时进行更新
      sceneProjectorInstance = sceneProjectorInstanceMap[id]
      sceneProjectorCameraModel = sceneProjectorCameraModelMap[id + '_camera']
    } else {
      // 创建场景投放对象
      createSceneProjectorInstance()
      // 创建观察点相机对象
      if (state.currentProjectorData.renderType === 0) {
        createCameraModelInstance()
      }
    }
  }

  function handleReturnProjectorList(isBack = true) {
    const {
      currentProjectorData: { id, isProjected, renderType }
    } = state

    // 不处于投放状态则移除投放
    if (!isProjected) {
      _deleteSceneProjector([id])
    }

    // 处于编辑状态的投放直接退出时移除投放重新创建修改之前的投放
    if (isBack && isEditMode.value) {
      _deleteSceneProjector([id])
      const targetProjectorData = currentSelectedLayerProjectorList.value.find(item => item.id === id)
      state.currentProjectorData = targetProjectorData

      if (renderType === 0) {
        // 创建观察点相机对象
        createCameraModelInstance()
      }
      // graphicLayer清除graphic对象再创建相同id的graphic对象同步执行有问题
      nextTick().then(() => {
        createSceneProjectorInstance()
        state.currentProjectorData = null
        state.mode = 'List'
      })
    } else {
      state.currentProjectorData = null
      state.mode = 'List'
    }
  }

  /**
   * 移除投放
   * @param ids 取消投放的投放id数组
   */
  function _deleteSceneProjector(ids = []) {
    ids.forEach(id => {
      // 投放对象
      const sceneProjector = sceneProjectorInstanceMap[id]
      if (sceneProjector) {
        viewer.scene.primitives.remove(sceneProjector)
        sceneProjectorInstance = null
        delete sceneProjectorInstanceMap[id]
      }

      // 相机对象
      const cameraModelId = id + '_camera'
      const cameraModel = sceneProjectorCameraModelMap[cameraModelId]
      if (cameraModel) {
        viewer.scene.primitives.remove(cameraModel)
        sceneProjectorCameraModel = null
        delete sceneProjectorCameraModelMap[cameraModelId]
      }

      // video对象
      if (projectorVideoDomMap[id]) {
        const { hlsPlayer } = projectorVideoDomMap[id]
        hlsPlayer && hlsPlayer.dispose()
        delete projectorVideoDomMap[id]
      }
      // graphic对象
      if (graphicsLayer) {
        graphicsLayer.removeGraphicByID(id)
      }
    })
  }

  function handleRenderTypeChange(val) {
    const {
      currentProjectorData: { id }
    } = state
    if (val === 'video') {
      if (sceneProjectorCameraModel) {
        sceneProjectorCameraModel.show = true
      }
      if (sceneProjectorInstance) {
        sceneProjectorInstance.show = true
      }
      const graphic = graphicsMap[id]
      if (graphic) {
        graphic.show = false
      }
    } else {
      if (sceneProjectorCameraModel) {
        sceneProjectorCameraModel.show = false
      }
      if (sceneProjectorInstance) {
        sceneProjectorInstance.show = false
      }
      const graphic = graphicsMap[id]
      if (graphic) {
        graphic.show = true
      }
    }
  }

  function addProjector() {
    const { projectors, currentSelectedLayerId, currentProjectorData } = state
    const targetProjectorList = projectors.find(item => item.id === currentSelectedLayerId)
    // 添加数据直接进行添加，编辑数据进行替换
    if (isAddMode.value) {
      targetProjectorList.projectorList.push(currentProjectorData)
    } else {
      const targetIndex = targetProjectorList.projectorList.findIndex(item => item.id === currentProjectorData.id)
      targetProjectorList.projectorList.splice(targetIndex, 1, currentProjectorData)
    }
    handleReturnProjectorList(false)
  }

  function createSceneProjectorInstance() {
    const { currentProjectorData } = state
    // renderType为0时使用SceneProjectorEx创建投放实例 为1使用graphicsLayer创建投放实例
    const {
      id,
      projectorType,
      renderType,
      pass,
      image,
      videoSource,
      cameraPosition,
      orientation,
      horizontAngle,
      verticalAngle,
      hintLineVisible,
      areaCoords
    } = currentProjectorData
    if (renderType === 0) {
      const { videoUrl } = videoSource
      const { x, y, z } = cameraPosition
      const { heading, pitch, roll } = orientation

      const viewPosition = Cesium.Cartographic.toCartesian(Cesium.Cartographic.fromDegrees(x, y, z))
      const initParams = {
        scene: viewer.scene,
        pass,
        source: projectorType === 'video' ? videoUrl : image,
        viewPosition,
        heading: Cesium.Math.toRadians(heading),
        pitch: Cesium.Math.toRadians(pitch),
        roll: Cesium.Math.toRadians(roll),
        horizontAngle: Cesium.Math.toRadians(horizontAngle),
        verticalAngle: Cesium.Math.toRadians(verticalAngle),
        hintLineVisible
      }
      sceneProjectorInstance = new Cesium.SceneProjectorEx(initParams)
      sceneProjectorInstance.id = id
      sceneProjectorInstanceMap[id] = sceneProjectorInstance
      // 添加场景投放
      viewer.scene.primitives.add(sceneProjectorInstance)
    } else {
      // 如果无绘制的坐标则不创建graphic对象，在绘制结束后再创建
      if (areaCoords && areaCoords.length > 0) {
        _createGraphic(currentProjectorData)
      }
    }
  }

  async function createCameraModelInstance() {
    const { modelUrl, modelOffset, modelScale, currentProjectorData } = state
    const { id, cameraPosition, orientation } = currentProjectorData

    const cameraModelId = id + '_camera'
    if (sceneProjectorCameraModelMap[cameraModelId]) {
      sceneProjectorCameraModel = sceneProjectorCameraModelMap[cameraModelId]
    } else {
      const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
      let modelMatrix = getModelMatrix(viewPosition, orientation, modelOffset)
      let options = {
        id: cameraModelId,
        url: modelUrl,
        modelMatrix,
        scale: modelScale
      }
      let modelPrimitive = await Cesium.Model.fromGltfAsync(options)

      const { _boundingSphere } = modelPrimitive
      const { heading, pitch } = orientation
      const targetPosition = zondy.cesium.AlgorithmLib.pickFromRay(viewer.scene, viewPosition, {
        heading,
        pitch,
        distance: 150
      })
      const cameraModelPosition = getCameraModelPosition(targetPosition, viewPosition, _boundingSphere.radius)
      modelMatrix = getModelMatrix(cameraModelPosition, orientation, modelOffset)
      options = {
        id: cameraModelId,
        url: modelUrl,
        modelMatrix,
        scale: modelScale
      }

      modelPrimitive = await Cesium.Model.fromGltfAsync(options)
      sceneProjectorCameraModel = viewer.scene.primitives.add(modelPrimitive)
      sceneProjectorCameraModelMap[cameraModelId] = sceneProjectorCameraModel
    }
  }

  function updateCameraModelInstance() {
    if (!sceneProjectorCameraModel) {
      return
    }
    const { modelOffset, currentProjectorData } = state
    const { cameraPosition, orientation } = currentProjectorData
    const { _boundingSphere } = sceneProjectorCameraModel
    const { heading, pitch } = orientation
    const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
    const targetPosition = zondy.cesium.AlgorithmLib.pickFromRay(viewer.scene, viewPosition, {
      heading,
      pitch,
      distance: 150
    })
    const cameraModelPosition = getCameraModelPosition(targetPosition, viewPosition, _boundingSphere.radius)
    const modelMatrix = getModelMatrix(cameraModelPosition, orientation, modelOffset)
    sceneProjectorCameraModel.modelMatrix = modelMatrix
  }

  /**
   * @description 获取朝向参数
   * @param viewPosition 相机位置
   * @param 目标点位置
   * @returns result
   */
  function getOrientationParameter(viewPosition: object, targetPosition: object) {
    // 计算heading初始值
    const viewCartographic = Cesium.Cartographic.fromCartesian(viewPosition)
    const longitude = Cesium.Math.toDegrees(viewCartographic.longitude)
    const latitude = Cesium.Math.toDegrees(viewCartographic.latitude)
    const matrix = zondy.cesium.AlgorithmLib.getTransform(longitude, latitude, viewCartographic.height)
    const inverseMatrix = Cesium.Matrix4.inverse(matrix, new Cesium.Matrix4())
    const viewLocal = Cesium.Matrix4.multiplyByPoint(inverseMatrix, viewPosition, new Cesium.Cartesian3())
    const targetLocal = Cesium.Matrix4.multiplyByPoint(inverseMatrix, targetPosition, new Cesium.Cartesian3())
    const r = Cesium.Cartesian3.distance(viewLocal, targetLocal)
    const y = Math.sqrt(Math.pow(r, 2) - Math.pow(targetLocal.z, 2))
    let vectorLeft = Cesium.Cartesian3.subtract(new Cesium.Cartesian3(0, y, 0), viewLocal, new Cesium.Cartesian3())
    const vectorRight = Cesium.Cartesian3.subtract(targetLocal, viewLocal, new Cesium.Cartesian3())
    vectorRight.z = 0

    let heading = Cesium.Math.toDegrees(Cesium.Cartesian3.angleBetween(vectorLeft, vectorRight))
    if (vectorLeft.x * vectorRight.y - vectorRight.x * vectorLeft.y > 0) {
      heading = -heading + 360
    }
    vectorLeft = new Cesium.Cartesian3(vectorRight.x, vectorRight.y, 0)
    Cesium.Cartesian3.normalize(vectorLeft, vectorLeft)
    vectorRight.z = targetLocal.z

    let pitch = Cesium.Math.toDegrees(Cesium.Cartesian3.angleBetween(vectorLeft, vectorRight))
    if (targetLocal.z < viewLocal.z) {
      pitch = -pitch
    }
    const pitchDirection = vectorLeft
    const result = {
      heading,
      pitch,
      pitchDirection
    }
    return result
  }

  /**
   * @description 获取相机模型矩阵
   * @param {object} cartesian3Position 位置
   * @param {object} orientation 偏转角
   * @param {object} modelOffset 偏移量
   * @returns modelMatrix
   */
  function getModelMatrix(cartesian3Position, orientation, modelOffset) {
    const { headingOffset, pitchOffset, rollOffset } = modelOffset
    // 弧度的航向分量。
    const heading = Cesium.Math.toRadians(orientation.heading + headingOffset)
    // 弧度的螺距分量。
    const pitch = Cesium.Math.toRadians(orientation.pitch + pitchOffset)
    // 滚动分量（以弧度为单位）
    const roll = Cesium.Math.toRadians(orientation.roll + rollOffset)
    // HeadingPitchRoll旋转表示为航向，俯仰和滚动。围绕Z轴。节距是绕负y轴的旋转。滚动是关于正x轴。
    const hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll)
    const modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(cartesian3Position, hpr)
    return modelMatrix
  }

  /**
   * 获取相机模型位置，为确保视频投放(不被相机模型遮挡，需将相机模型往观察点和视点反方向移动)
   * @param targetPosition
   * @param viewPosition
   * @param distance
   * @returns
   */
  function getCameraModelPosition(targetPosition, viewPosition, distance) {
    // 根据相机的观察点和视点计算两点的方向，
    // 取反，将相机往计算的反方向移动包围球半径的距离，
    // 确保相机模型不在相机的观察点和视点之间，以防遮挡视频投放(防止视频部分投放在相机模型上)
    let direction = new Cesium.Cartesian3()
    let dist = new Cesium.Cartesian3()
    let position = new Cesium.Cartesian3()
    direction = Cesium.Cartesian3.subtract(targetPosition, viewPosition, direction)
    direction = Cesium.Cartesian3.normalize(direction, new Cesium.Cartesian3())
    dist = Cesium.Cartesian3.multiplyByScalar(direction, -distance, new Cesium.Cartesian3())
    position = Cesium.Cartesian3.add(viewPosition, dist, new Cesium.Cartesian3())
    return position
  }

  function pickCameraParams(action: string) {
    // 创建提示对象
    if (tooltip === null) {
      tooltip = new zondy.cesium.Tooltip(viewer.container, {})
    }

    // 注册系列事件
    onClick(e => {
      const cartesian = viewer.scene.pickPosition(e.position)

      if (cartesian) {
        const { currentProjectorData } = state
        // 拾取摄像头位置
        if (action === 'cameraPosition') {
          // 将笛卡尔坐标转换为地理坐标
          const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian)
          const lng = Cesium.Math.toDegrees(cartographic.longitude)
          const lat = Cesium.Math.toDegrees(cartographic.latitude)
          const height = parseFloat(cartographic.height.toFixed(3))
          currentProjectorData.cameraPosition.x = lng
          currentProjectorData.cameraPosition.y = lat
          currentProjectorData.cameraPosition.z = height
        } else if (action === 'orientation') {
          // 拾取摄像头朝向
          const { cameraPosition, orientation } = currentProjectorData
          const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
          const { heading, pitch } = getOrientationParameter(viewPosition, cartesian)
          orientation.heading = heading
          orientation.pitch = pitch
        }
      }
    })
    onMouseMove(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (cartesian) {
        if (tooltip) {
          if (action === 'cameraPosition') {
            tooltip.showAt(e.position, '点击左键确认位置，点击右键结束')
          } else if (action === 'orientation') {
            tooltip.showAt(e.position, '移动鼠标确认位置，点击右键结束')
          }
        }
        if (action === 'orientation') {
          // 拾取摄像头朝向
          const {
            currentProjectorData: { cameraPosition, orientation }
          } = state
          const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
          const { heading, pitch } = getOrientationParameter(viewPosition, cartesian)
          orientation.heading = heading
          orientation.pitch = pitch
        }
      }
    })
    onRightClick(() => {
      // 停止
      // 清除所有事件
      clearAllEvents()
      // 销毁提示对象
      if (tooltip) {
        tooltip.destroy()
        tooltip = null
      }
    })
  }

  /**
   * 文件上传beforeImageUpload
   * @param file 文件对象
   */
  function beforeImageUpload(file) {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      state.currentProjectorData.image = reader.result
      // 更新投放资源
      projectorParamasChange(reader.result, 'source')
    }
    return false
  }

  /**
   * 具名插槽imageUpload提供的默认方法，用于更新当前编辑/新增的投放设置中的图片路径
   * @param image 图片上传后的访问路径/base64
   */
  function updateImageUrl(image) {
    state.currentProjectorData.image = image
    projectorParamasChange(image, 'source')
  }

  /**
   *  根据当前协议类型获取网络协议类型
   * @param protocol 协议类型
   * @returns
   */
  function _getVideoPlayerType(protocol: string) {
    let type: string
    switch (protocol) {
      case 'mp4':
        type = 'video/mp4'
        break
      case 'm3u8':
        type = 'application/x-mpegURL'
        break
      case 'webm':
        type = 'video/webm'
        break
      case 'ogg':
        type = 'video/ogg'
        break
      default:
        type = 'video/mp4'
        break
    }
    return type
  }

  /**
   * 创建html视频元素
   * @param {*} protocol 协议类型
   * @param {*} videoUrl 视频地址/视频二进制数据
   * @returns
   */
  function _createVideoElement(protocol: string, videoUrl: any, id: string) {
    if (projectorVideoDomMap[id]) {
      const { videoDom } = projectorVideoDomMap[id]
      return videoDom
    }
    const {
      previewContainer: { width, height }
    } = state
    const playerType = _getVideoPlayerType(protocol)
    const videoContainer = document.createElement('div')
    videoContainer.innerHTML = `<video id="projector-video-${id}" class="video-js vjs-default-skin" controls preload="auto" width="${width}" height="${height}" crossOrigin="anonymous">
    <source src="${videoUrl}" type="${playerType}" /></video>`
    const videoDom = videoContainer.getElementsByTagName('video')[0]
    const options = {
      // 添加 import ‘videojs-contrib-hls’控制台会报错， 原因是vite创建的项目没有webpack打包工具
      html5: {
        // 使用videojs的HLS播放器
        vhs: {
          overrideNative: true
        },
        nativeVideoTracks: false,
        nativeAudioTracks: false,
        nativeTextTracks: false
      },
      // 播放速度  playbackRates: [0.7, 1.0, 1.5, 2.0],
      autoplay: true, // 如果true,浏览器准备好时开始回放。
      loop: true, // 视频一结束就重新开始。
      preload: 'auto', // 建议浏览器在<video>加载元素后是否应该开始下载视频数据。auto浏览器选择最佳行为,立即开始加载视频（如果浏览器支持）
      aspectRatio: '16:9', // 将播放器置于流畅模式，并在计算播放器的动态大小时使用该值。值应该代表一个比例 - 用冒号分隔的两个数字（例如"16:9"或"4:3"）
      fluid: true // 当true时，Video.js player将拥有流体大小。换句话说，它将按比例缩放以适应其容器。
    }
    const hlsPlayer = videojs(videoDom, options)
    hlsPlayer.src({
      type: playerType,
      src: videoUrl
    })
    hlsPlayer.load(videoUrl)
    hlsPlayer.play()
    hlsPlayer.loop()
    projectorVideoDomMap[id] = {
      videoDom,
      hlsPlayer
    }
    return videoDom
  }

  function videoUrlOnChange() {
    // 当视频地址为全路径时才进行视频的创建和更新
    if (isFullVideoUrl.value) {
      let targetVideoDom: HTMLVideoElement
      const {
        currentProjectorData: { videoSource, id },
        previewContainer: { videoContainerId }
      } = state
      targetVideoDom = projectorVideoDomMap[id]?.videoDom
      // 如果存在直接清除并移除dom元素重新创建
      if (targetVideoDom) {
        delete projectorVideoDomMap[id]
        const projectorVideoContainer = document.getElementById(videoContainerId)
        projectorVideoContainer.removeChild(targetVideoDom)
      }
      targetVideoDom = _createVideoElement(videoSource.protocol, videoSource.videoUrl, id)
      _appendDomToProjectorVideoContainer(targetVideoDom)
      // projectorParamasChange(targetVideoDom, 'source')
      projectorParamasChange(videoSource.videoUrl, 'source')
    }
  }

  function _appendDomToProjectorVideoContainer(targetVideoDom: HTMLVideoElement) {
    const {
      previewContainer: { videoContainerId, height }
    } = state
    const projectorVideoContainer = document.getElementById(videoContainerId)
    projectorVideoContainer.innerHTML = ''
    targetVideoDom.height = height
    targetVideoDom.controls = true
    projectorVideoContainer.appendChild(targetVideoDom)
  }

  function videoProtocolOnChange(val: string) {
    const {
      currentProjectorData: { id }
    } = state
    // 对于已创建的videoDom 直接更新type属性
    const targetVideoDom = projectorVideoDomMap[id]
    if (targetVideoDom) {
      const playerType = _getVideoPlayerType(val)
      targetVideoDom.type = playerType
    }
  }

  function onCameraPositionChange() {
    const {
      currentProjectorData: {
        cameraPosition: { x, y, z }
      }
    } = state
    const viewPosition = Cesium.Cartographic.toCartesian(Cesium.Cartographic.fromDegrees(x, y, z))
    projectorParamasChange(viewPosition, 'viewPosition')
    updateCameraModelInstance()
  }

  function projectorParamasChange(value, key, isToRadians = false) {
    if (sceneProjectorInstance) {
      sceneProjectorInstance[key] = isToRadians ? Cesium.Math.toRadians(value) : value
      isToRadians && updateCameraModelInstance()
    }
  }

  function drawElement(type: string) {
    // 绘制之前先移除graphic
    const {
      currentProjectorData: { id }
    } = state

    if (graphicsLayer) {
      graphicsLayer.removeGraphicByID(id)
    }

    if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)
      const cesiumColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      drawTool.setGroundPrimitiveType('BOTH')
      switch (type) {
        case 'rectangle':
          drawTool.startDrawingExtent({
            color: cesiumColor,
            callback: (result: object) => _drawElementCallback(result, type)
          })
          break
        case 'polygon':
          drawTool.startDrawingPolygon({
            color: cesiumColor,
            callback: (result: object) => _drawElementCallback(result, type)
          })
          break
        default:
          break
      }
    }
  }

  function _drawElementCallback(result, type) {
    drawTool.stopDrawing()
    if (!graphicsLayer) {
      graphicsLayer = new zondy.cesium.GraphicsLayer(viewer, {})
    }
    let areaCoords = null
    switch (type) {
      case 'rectangle':
        const {
          extent: { west, south, east, north }
        } = result
        const westLng = Cesium.Math.toDegrees(west)
        const eastLng = Cesium.Math.toDegrees(east)
        const southLat = Cesium.Math.toDegrees(south)
        const northLat = Cesium.Math.toDegrees(north)
        const rectanglePosition = [
          [eastLng, southLat], // 东南角
          [westLng, northLat] // 西北角
        ]
        areaCoords = rectanglePosition.map((item: any[]) => {
          return Cesium.Cartesian3.fromDegrees(item[0], item[1], item[2] || 0)
        })
        break
      case 'polygon':
        const { positions } = result
        areaCoords = positions
        break
      default:
        break
    }
    state.currentProjectorData.areaCoords = areaCoords
    state.currentProjectorData.areaType = type
    _createGraphic(state.currentProjectorData)
    drawTool.destroy()
    drawTool = null
  }

  function _createGraphic(data: any) {
    const { id, projectorType, image, videoSource, areaType, areaCoords, heightReference, offsetHeight } = data
    const { protocol, videoUrl } = videoSource
    let element = undefined
    if (projectorType === 'image') {
      element = image
    } else if (projectorType === 'video') {
      element = _createVideoElement(protocol, videoUrl, id)
    }

    const graphic = new zondy.cesium.Graphic({
      id,
      type: areaType,
      positions: areaCoords,
      style: {
        // 图片材质
        material: Cesium.Material.fromType(Cesium.Material.ImageType, {
          // 图片url
          image: element,
          // x、y轴重复
          repeat: new Cesium.Cartesian2(1.0, 1.0)
        }),
        // 固定高度
        perPositionHeight: heightReference === 0,
        // 离地高度
        offsetHeight,
        // 是否贴地
        classificationType: heightReference === 2 ? Cesium.ClassificationType.BOTH : undefined
      }
    })
    graphicsMap[id] = graphic
    if (!graphicsLayer) {
      graphicsLayer = new zondy.cesium.GraphicsLayer(viewer, {})
    }
    graphicsLayer.addGraphic(graphic)
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    backupDepthTest()
    updateDepthTest(true)

    backupLogarithmicDepthBuffer()
    updateLogarithmicDepthBuffer(true)

    backupFarToNearRatio()
    updateFarToNearRatio(1000000)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    restoreDepthTest()
    restoreLogarithmicDepthBuffer()
    restoreFarToNearRatio()
  }

  function clear() {
    _restoreSceneState()
    // 销毁处于投放中的视频
    _destroyPutProjectors()
  }

  return {
    ...toRefs(state),
    currentSelectedLayerProjectorList,
    parametersVisible,
    isSelectedProjectorValid,
    isProjectorSelected,
    isAddMode,
    isEditMode,
    isFullVideoUrl,
    showPreviewDataEmptyImage,
    pagination,
    showMaximumConfirm,
    showMaximumConfirmContent,
    showAddLayerModal,
    emptyImage,
    getProjectors,
    getCurrentSelectedLayerId,
    editLayer,
    deleteLayer,
    showSelectOptionsChange,
    onSelectOptionsChange,
    onEditLayerOk,
    onEditLayerCancel,
    addLayer,
    handleBatchOperationChange,
    handleAllSelectChange,
    handleProjectorOperationClick,
    handleBatchProjectorDeleteClick,
    onPutProjector,
    handleProjectorSettingClick,
    handleProjectorDeleteClick,
    handleProjectorLocationClick,
    handleProjectorSelectChange,
    addProjectorData,
    handleReturnProjectorList,
    handleRenderTypeChange,
    addProjector,
    pickCameraParams,
    beforeImageUpload,
    updateImageUrl,
    videoUrlOnChange,
    videoProtocolOnChange,
    projectorParamasChange,
    onCameraPositionChange,
    drawElement,
    clear
  }
}
