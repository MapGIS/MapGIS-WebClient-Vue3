import { reactive, toRefs, onUnmounted, computed, onMounted, nextTick, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneProjectorProps, SceneProjectorEmits } from './types'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useScene, useMouseEvent, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import { cloneDeep } from 'lodash-es'

export const useSceneProjector = (
  props: SceneProjectorProps,
  emit: SetupContext<SceneProjectorEmits>['emit'],
  newLayerNameInputRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { backupLogarithmicDepthBuffer, updateLogarithmicDepthBuffer, restoreLogarithmicDepthBuffer } = useSceneState()
  const { onClick, onMouseMove, onRightClick, clearAllEvents } = useMouseEvent()

  // 状态数据
  const state = reactive({
    // 投放列表，以图层分类
    projectors: props.projectors,
    // 默认选择的图层ID
    currentSelectedLayerId: props.defaultSelectedLayerId,
    // 最大场景投放数量
    maxProjectedNum: props.maxProjectedNum,
    // 是否禁止输入图片地址
    disabledImageUrlInput: props.disabledImageUrlInput,
    // 相机模型地址
    modelUrl: props.modelUrl,
    // 相机模型偏移量
    modelOffset: props.modelOffset,
    // 相机模型缩放比例
    modelScale: props.modelScale,
    // 当前模式：List、Edit、Add
    mode: '',
    // 添加图层的名称
    newLayerName: '',
    // 编辑图层的ID
    editLayerId: undefined,
    // 编辑图层名称
    editLayerName: '',
    // 是否开启批量操作
    batchOperation: false,
    // 当前投放图层内选择的投放列表
    currentSelectedProjectors: [],
    // 当前投放
    currentProjector: null,
    // 批量操作是否全部勾选
    allSelect: false,
    // 预览区域设置参数
    previewContainer: {
      // dom id
      videoContainerId: 'projector-video-container',
      width: '100%',
      height: 200
    },
    // 当前已投放数量
    currentProjectedNum: 0
  })

  // 拾取添加提示
  let tooltip = null

  // 绘制工具
  let drawTool = null

  // 场景投放对象映射
  let sceneProjectorObjectMap = {}

  // 场景投放相机模型映射
  let sceneProjectorCameraModelMap = {}

  // 场景投放根据投放id创建的video标签映射
  let projectorVideoDomMap = {}

  // 基于绘制投放面的覆盖物图层
  let graphicsLayer = null

  // graphics映射
  let graphicsMap = {}

  // 当前场景投放对象
  let currentSceneProjectorObject = null

  // 当前场景投放相机模型
  let currentSceneProjectorCameraModel = null

  // 场景投放默认参数（不包含id和name）
  const defaultProjectorParameters = {
    // 场景投放描述
    description: undefined,
    // 是否投放
    isProjected: true,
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
    showLine: true,
    // 绘制投放区域方式下存储的绘制点位坐标
    areaCoords: [],
    // 投放区域方式下绘制的投放区域类型，rectangle：矩形；polygon：多边形
    areaType: undefined,
    // 是否贴场景选择，0：使用边界点的高度,仅在绘制区域选择为多边形时生效；1：忽略边界点的高度,使用指定的高度；2：贴场景
    heightReference: 2,
    // 离地高度 在heightReference值为1时使用（忽略边界点的高度,使用指定的高度）
    offsetHeight: 5
  }

  // 分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
      _resetAllOperations()
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
      _resetAllOperations()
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

  // 判断视频路径是否完整，如果不完整不创建video对象
  const isFullVideoUrl = computed(() => {
    const {
      currentProjector: { videoSource }
    } = state
    return videoSource?.videoUrl?.endsWith(`.${videoSource.protocol}`)
  })

  // 判断视频地址或图片地址是否有效
  const isProjectorMediaResourceValid = computed(() => {
    if (state.currentProjector.projectorType === 'video' && !isFullVideoUrl.value) {
      return false
    } else if (state.currentProjector.projectorType === 'image' && !state.currentProjector.image) {
      return false
    }

    return true
  })

  // 投放确定按钮是否可用
  const isProjectorOkEnabled = computed(() => {
    // 首先是资源有效
    if (!isProjectorMediaResourceValid.value) {
      return false
    }

    // 其次如果是绘制投放面，必须有绘制面
    if (state.currentProjector.renderType === 1) {
      if (!state.currentProjector.areaCoords || state.currentProjector.areaCoords.length === 0) {
        return false
      }
    }

    return true
  })

  // 所有处于投放状态的投放列表
  const allProjectedProjectors = computed(() => {
    // 找到需要取消投放的列表
    const projectedList = []
    state.projectors.forEach(layer => {
      layer.projectorList.forEach(projector => {
        if (projector.isProjected) {
          projectedList.push(projector)
        }
      })
    })

    return projectedList
  })

  const showPreviewDataEmptyImage = computed(() => {
    const { currentProjector } = state

    return currentProjector?.projectorType === 'video'
      ? !currentProjector?.videoSource?.videoUrl
      : !currentProjector?.image
  })

  const singleShowMaximumConfirm = computed(() => {
    return function (projector) {
      const { currentProjectedNum, maxProjectedNum } = state

      return currentProjectedNum >= maxProjectedNum && !projector.isProjected
    }
  })

  const multiShowMaximumConfirm = computed(() => {
    const { currentProjectedNum, maxProjectedNum, currentSelectedProjectors } = state
    const needProjectors = currentSelectedProjectors.filter(projector => !projector.isProjected)

    if (needProjectors.length === 0) {
      return false
    }

    return currentProjectedNum + needProjectors.length > maxProjectedNum
  })

  const addShowMaximumConfirm = computed(() => {
    const { currentProjectedNum, maxProjectedNum } = state

    return currentProjectedNum >= maxProjectedNum && isAddMode
  })

  const showMaximumConfirmContent = computed(() => {
    const { currentProjectedNum, maxProjectedNum } = state
    const projectorNum = maxProjectedNum - currentProjectedNum > 0 ? maxProjectedNum - currentProjectedNum : 0
    const content = `最大处于投放状态的数量为${maxProjectedNum}<br/>已投放${currentProjectedNum}，还可投放${projectorNum}`

    return content
  })

  onMounted(() => {
    // 备份和更新场景状态
    _backupAndUpdateSceneState()
    // 初始化场景投放，如果存在选择图层ID，并且该图层ID对应的投放列表中存在投放状态的投放，则开启投放
    _initProjectorObjects()
  })

  onUnmounted(() => {
    clear()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 获取场景投放列表
   *
   * @returns 投放列表
   */
  function getProjectors() {
    return cloneDeep(state.projectors)
  }

  /**
   * 获取当前选中的图层ID
   *
   * @returns 当前选中的图层ID
   */
  function getCurrentSelectedLayerId() {
    return state.currentSelectedLayerId
  }

  function clearState() {
    // 停止绘制状态
    _stopDrawElement()
  }

  function clear() {
    clearState()

    // 真正的清除，完全的清除，包括停止添加和删除所有的投放
    // 销毁处于投放中的对象
    _clearProjectorObjects()
    // 投放列表
    state.projectors = []
    // 场景投放对象映射
    sceneProjectorObjectMap = {}
    // 场景投放相机模型对象映射
    sceneProjectorCameraModelMap = {}
    // 场景投放根据投放id创建的video标签映射
    projectorVideoDomMap = {}
    // graphics映射
    graphicsMap = {}

    // 当前选择清空
    state.currentProjector = null
    state.currentSelectedProjectors = []

    // 设置当前的模式为空
    state.mode = ''
    // 还原场景状态
    _restoreSceneState()
  }

  /**
   * 添加图层
   *
   * @param e 事件对象
   */
  function addLayer(e) {
    // 阻止默认事件
    e.preventDefault()

    // 默认的图层对象
    const layer = {
      id: uuid(),
      name: state.newLayerName || `投放图层${state.projectors.length + 1}`,
      projectorList: []
    }

    // 将该图层放入到整个投放图层列表中
    state.projectors.push(layer)

    // 默认选择新添加的图层
    state.currentSelectedLayerId = layer.id

    // 添加完毕后重置新增图层的名称，并确保其获取焦点，可以连续输入
    state.newLayerName = ''
    setTimeout(() => {
      newLayerNameInputRef.value?.focus()
    }, 0)
  }

  /**
   * 根据ID编辑图层，这里只编辑图层名称
   *
   * @param id 图层ID
   */
  function editLayer(id) {
    // 设置当前编辑图层的ID，便于UI展示
    state.editLayerId = id

    // 设置当前编辑图层的名称，便于UI展示
    const findLayer = state.projectors.find(layer => layer.id === id)
    state.editLayerName = findLayer.name
  }

  /**
   * 根据ID删除图层
   *
   * @param id 图层ID
   */
  function deleteLayer(id) {
    // 先删除该图层的场景投放
    const findLayer = state.projectors.find(layer => layer.id === id)
    if (findLayer && findLayer.projectorList) {
      findLayer.projectorList.forEach(projector => {
        _destroyProjectorObject(projector)
      })
    }

    // 删除该图层
    state.projectors = state.projectors.filter(layer => layer.id !== id)

    // 如果删除的正好是选择的图层，那么需要选择重置为undefined
    if (state.currentSelectedLayerId === id) {
      state.currentSelectedLayerId = undefined
    }
  }

  /**
   * 确定编辑图层
   *
   * @param e 事件对象
   */
  function handleEditLayerOk(e) {
    // 阻止事件冒泡
    e.stopPropagation()

    // 拿到当前编辑图层的ID和名称
    const { editLayerName, editLayerId } = state

    // layerEditName的值为空时不关闭编辑界面
    if (editLayerName !== undefined && editLayerName.trim().length > 0) {
      const findLayer = state.projectors.find(layer => layer.id === editLayerId)
      // 设置编辑图层的名称
      findLayer.name = editLayerName

      // 重置编辑图层信息
      state.editLayerId = undefined
      state.editLayerName = undefined
    }
  }

  /**
   * 取消编辑图层
   *
   * @param e 事件对象
   */
  function handleEditLayerCancel(e) {
    // 阻止事件冒泡
    e.stopPropagation()

    // 重置编辑图层信息
    state.editLayerId = undefined
    state.editLayerName = undefined
  }

  /**
   * 点击投放图标，进行投放切换
   *
   * @param projector 投放
   */
  function handleProjectorIconClick(projector) {
    _updateProjectorProjected(projector, !projector.isProjected)
  }

  /**
   * 设置投放
   *
   * @param projector 投放
   */
  function handleProjectorSettingClick(projector) {
    state.mode = 'Edit'
    state.currentProjector = cloneDeep(projector)

    const {
      isProjected,
      id,
      projectorType,
      videoSource: { protocol, videoUrl }
    } = state.currentProjector

    // 编辑时如果是资源路径是视频，将对应的dom节点放到对应的dom中
    if (projectorType === 'video') {
      const targetVideo = projectorVideoDomMap[id]
      const videoDom = targetVideo?.videoDom ? targetVideo?.videoDom : _createVideoElement(protocol, videoUrl, id)
      // 此时编辑页面还没有渲染完，无法找到dom对象，需要nextTick处理
      nextTick().then(() => _appendDomToProjectorVideoContainer(videoDom))
    }

    // 如果处于投放状态不再创建，直接从对应的存储对象中获取
    if (isProjected) {
      // graphic对象不用处理，重新绘制时进行更新
      currentSceneProjectorObject = sceneProjectorObjectMap[id]
      currentSceneProjectorCameraModel = sceneProjectorCameraModelMap[id + '_camera']
    }
  }

  /**
   * 删除投放
   *
   * @param projector 投放
   */
  function handleProjectorDeleteClick(projector) {
    _deleteProjector(projector)
  }

  /**
   * 点击定位图标进行定位飞行
   *
   * @param projector 投放
   */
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

  /**
   * 投放选择变化
   *
   * @param projector 投放
   * @param event 事件
   */
  function handleProjectorSelectChange(projector, event) {
    const findIndex = state.currentSelectedProjectors.findIndex(item => item.id === projector.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedProjectors.push(projector)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedProjectors.splice(findIndex, 1)
      }
    }
  }

  /**
   * 是否批量操作变化
   */
  function handleBatchOperationChange() {
    _resetAllOperations()
  }

  /**
   * 全选
   *
   * @param event 事件
   */
  function handleAllSelectChange(event) {
    // 防止出现删除最后一页后，页码不自动更新的情况，需要手动计算current的数据是否还有效
    // 如果当前页没有数据，则回退到前一页
    if (
      currentSelectedLayerProjectorList.value.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= currentSelectedLayerProjectorList.value.length
    ) {
      pagination.current -= 1
    }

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

  /**
   * 批量删除选择的投放
   */
  function handleBatchProjectorDeleteClick() {
    // 遍历删除
    state.currentSelectedProjectors.forEach(projector => {
      _deleteProjector(projector)
    })
    // 重置
    _resetAllOperations()
  }

  /**
   * 更多操作点击
   */
  function handleMoreOperationClick({ key }) {
    if (key === 'projected') {
      // 选择的全部投放
      state.currentSelectedProjectors.forEach(item => {
        _updateProjectorProjected(item, true)
      })
    } else if (key === 'nonprojected') {
      // 选择的全部不投放
      state.currentSelectedProjectors.forEach(item => {
        _updateProjectorProjected(item, false)
      })
    }
  }

  /**
   * 添加投放
   */
  function addProjector() {
    // 当前为添加模式
    state.mode = 'Add'
    state.currentProjector = {
      id: uuid(),
      name: `投放${currentSelectedLayerProjectorList.value.length + 1}`,
      ...cloneDeep(defaultProjectorParameters)
    }

    // 创建场景投放对象
    currentSceneProjectorObject = _createSceneProjectorObject(state.currentProjector)

    // 当是《输入摄像头参数》时，需要创建观察点相机对象
    if (state.currentProjector.renderType === 0) {
      currentSceneProjectorCameraModel = null
      _createCameraModelObject(state.currentProjector).then(cameraModel => {
        currentSceneProjectorCameraModel = cameraModel
      })
    }
  }

  /**
   * 返回投放列表
   */
  function handleReturnProjectorList() {
    // 停止绘制状态
    _stopDrawElement()

    // 设置当前的模式为投放列表
    state.mode = 'List'

    // 返回时需要考虑如果是Add，则直接删除，如果是Edit，则替换
    if (isAddMode.value) {
      // 直接删除
      _destroyProjectorObject(state.currentProjector)
    } else {
      // 对于处于投放状态的投放
      if (state.currentProjector.isProjected) {
        // 获取编辑前的原始投放数据，先删除再替换
        const findProjector = currentSelectedLayerProjectorList.value.find(
          item => item.id === state.currentProjector.id
        )
        if (findProjector) {
          // 先删后替换
          _destroyProjectorObject(findProjector)
          _createProjectorObject(findProjector)
        } else {
          // 找不到则代表是新增投放在编辑页面取消新增操作
          _destroyProjectorObject(state.currentProjector)
        }
      }
    }
  }

  /**
   * 投放方式变化后
   *
   * @param type 投放方式
   */
  function handleRenderTypeChange(type) {
    const projectorId = state.currentProjector.id
    const isVideoType = type === 'video'

    if (currentSceneProjectorCameraModel) {
      currentSceneProjectorCameraModel.show = isVideoType
    }
    if (currentSceneProjectorObject) {
      currentSceneProjectorObject.show = isVideoType
    }

    const graphic = graphicsMap[projectorId]
    if (graphic) {
      graphic.show = !isVideoType
    }
  }

  /**
   * 确定添加投放
   */
  function handleAddProjectorOk(isProjected = true) {
    const { currentProjector } = state

    if (!isProjectorMediaResourceValid.value) {
      return
    }

    if (isAddMode.value) {
      // 添加数据直接进行添加
      currentSelectedLayerProjectorList.value.push(currentProjector)
      // 如果设置为不投放状态，则需要销毁
      if (!isProjected) {
        currentProjector.isProjected = false
        _destroyProjectorObject(currentProjector)
      } else {
        state.currentProjectedNum++
      }
    } else {
      // 编辑数据进行替换
      const index = currentSelectedLayerProjectorList.value.findIndex(item => item.id === currentProjector.id)
      currentSelectedLayerProjectorList.value.splice(index, 1, currentProjector)
    }

    // 停止绘制状态
    _stopDrawElement()

    // 设置当前的模式为投放列表
    state.mode = 'List'
  }

  /**
   * 拾取摄像头参数
   *
   * @param action 摄像头参数类型
   */
  function handlePickCameraParams(action: string) {
    // 创建提示对象
    if (tooltip === null) {
      tooltip = new zondy.cesium.Tooltip(viewer.container, {})
    }

    // 注册系列事件
    onClick(e => {
      const cartesian = viewer.scene.pickPosition(e.position)

      if (cartesian) {
        const { currentProjector } = state
        // 拾取摄像头位置
        if (action === 'cameraPosition') {
          // 将笛卡尔坐标转换为地理坐标
          const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian)
          const lng = Cesium.Math.toDegrees(cartographic.longitude)
          const lat = Cesium.Math.toDegrees(cartographic.latitude)
          const height = parseFloat(cartographic.height.toFixed(3))
          currentProjector.cameraPosition.x = lng
          currentProjector.cameraPosition.y = lat
          currentProjector.cameraPosition.z = height
        } else if (action === 'orientation') {
          // 拾取摄像头朝向
          const { cameraPosition, orientation } = currentProjector
          const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
          const { heading, pitch } = _getOrientationParameter(viewPosition, cartesian)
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
            currentProjector: { cameraPosition, orientation }
          } = state
          const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
          const { heading, pitch } = _getOrientationParameter(viewPosition, cartesian)
          orientation.heading = heading
          orientation.pitch = pitch
        }
      }
    })
    onRightClick(() => {
      // 停止绘制状态
      _stopDrawElement()
    })
  }

  /**
   * 文件上传beforeImageUpload
   * @param file 文件对象
   */
  function onBeforeImageUpload(file) {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      state.currentProjector.image = reader.result
      // 更新投放资源
      handleProjectorParameterChange('source', reader.result)
    }
    return false
  }

  /**
   * 具名插槽imageUpload提供的默认方法，用于更新当前编辑/新增的投放设置中的图片路径
   *
   * @param image 图片上传后的访问路径/base64
   */
  function onUpdateImageUrl(image) {
    state.currentProjector.image = image
    handleProjectorParameterChange('source', image)
  }

  /**
   * 视频地址变化
   */
  function handleVideoUrlChange() {
    // 当视频地址为全路径时才进行视频的创建和更新
    if (isFullVideoUrl.value) {
      let targetVideoDom: HTMLVideoElement
      const {
        currentProjector: { videoSource, id },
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
      handleProjectorParameterChange('source', videoSource.videoUrl)
    }
  }

  /**
   * 视频协议变化
   *
   * @param val 协议类型
   */
  function handleVideoProtocolChange(val: string) {
    const {
      currentProjector: { id }
    } = state
    // 对于已创建的videoDom 直接更新type属性
    const targetVideoDom = projectorVideoDomMap[id]
    if (targetVideoDom) {
      const playerType = _getVideoPlayerType(val)
      targetVideoDom.type = playerType
    }
  }

  /**
   * 投放摄像头位置变化
   */
  function handleCameraPositionChange() {
    const {
      currentProjector: {
        cameraPosition: { x, y, z }
      }
    } = state
    const viewPosition = Cesium.Cartographic.toCartesian(Cesium.Cartographic.fromDegrees(x, y, z))
    handleProjectorParameterChange('viewPosition', viewPosition)
    _updateCameraModel()
  }

  /**
   * 投放参数变化
   *
   * @param key 参数名
   * @param value 参数值
   * @param isToRadians 是否转弧度（主要针对视角参数）
   */
  function handleProjectorParameterChange(key, value, isToRadians = false) {
    if (currentSceneProjectorObject) {
      currentSceneProjectorObject[key] = isToRadians ? Cesium.Math.toRadians(value) : value
      isToRadians && _updateCameraModel()
    }
  }

  /**
   * 绘制投放区域
   *
   * @param type 绘制类型
   */
  function handleDrawElement(type: string) {
    // 绘制之前先移除graphic
    const {
      currentProjector: { id }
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

  /**
   * 高度设置和高度值变化后，更新Grphic
   */
  function handleProjectorHeightChange() {
    if (state.currentProjector.isProjected) {
      // 先销毁，再创建
      _destroyProjectorObject(state.currentProjector)
      _createProjectorObject(state.currentProjector)
    }
  }

  /**
   * 更新摄像头模型对象
   */
  function _updateCameraModel() {
    if (!currentSceneProjectorCameraModel) {
      return
    }
    const { modelOffset, currentProjector } = state
    const { cameraPosition, orientation } = currentProjector
    const { _boundingSphere } = currentSceneProjectorCameraModel
    const { heading, pitch } = orientation
    const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
    const targetPosition = zondy.cesium.AlgorithmLib.pickFromRay(viewer.scene, viewPosition, {
      heading,
      pitch,
      distance: 150
    })
    const cameraModelPosition = _getCameraModelPosition(targetPosition, viewPosition, _boundingSphere.radius)
    const modelMatrix = _getModelMatrix(cameraModelPosition, orientation, modelOffset)
    currentSceneProjectorCameraModel.modelMatrix = modelMatrix
  }

  /**
   * 获取朝向参数
   *
   * @param viewPosition 相机位置
   * @param 目标点位置
   * @returns result
   */
  function _getOrientationParameter(viewPosition: object, targetPosition: object) {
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
   * 获取相机模型矩阵
   *
   * @param {object} cartesian3Position 位置
   * @param {object} orientation 偏转角
   * @param {object} modelOffset 偏移量
   * @returns modelMatrix
   */
  function _getModelMatrix(cartesian3Position, orientation, modelOffset) {
    const { headingOffset, pitchOffset, rollOffset } = modelOffset
    // 弧度的航向分量
    const heading = Cesium.Math.toRadians(orientation.heading + headingOffset)
    // 弧度的螺距分量
    const pitch = Cesium.Math.toRadians(orientation.pitch + pitchOffset)
    // 滚动分量（以弧度为单位）
    const roll = Cesium.Math.toRadians(orientation.roll + rollOffset)
    // HeadingPitchRoll旋转表示为航向，俯仰和滚动。围绕Z轴。节距是绕负y轴的旋转。滚动是关于正x轴
    const hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll)
    const modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(cartesian3Position, hpr)
    return modelMatrix
  }

  /**
   * 获取相机模型位置，为确保场景投放(不被相机模型遮挡，需将相机模型往观察点和视点反方向移动)
   * @param targetPosition
   * @param viewPosition
   * @param distance
   * @returns
   */
  function _getCameraModelPosition(targetPosition, viewPosition, distance) {
    // 根据相机的观察点和视点计算两点的方向，
    // 取反，将相机往计算的反方向移动包围球半径的距离，
    // 确保相机模型不在相机的观察点和视点之间，以防遮挡场景投放(防止视频部分投放在相机模型上)
    let direction = new Cesium.Cartesian3()
    let dist = new Cesium.Cartesian3()
    let position = new Cesium.Cartesian3()
    direction = Cesium.Cartesian3.subtract(targetPosition, viewPosition, direction)
    direction = Cesium.Cartesian3.normalize(direction, new Cesium.Cartesian3())
    dist = Cesium.Cartesian3.multiplyByScalar(direction, -distance, new Cesium.Cartesian3())
    position = Cesium.Cartesian3.add(viewPosition, dist, new Cesium.Cartesian3())
    return position
  }

  /**
   * 根据当前协议类型获取网络协议类型
   *
   * @param protocol 协议类型
   * @returns 网络协议类型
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
   *
   * @param {*} protocol 协议类型
   * @param {*} videoUrl 视频地址/视频二进制数据
   * @returns 视频元素
   */
  function _createVideoElement(protocol: string, videoUrl: any, id: string) {
    if (projectorVideoDomMap[id]) {
      const { videoDom } = projectorVideoDomMap[id]
      return videoDom
    }

    const {
      previewContainer: { width, height }
    } = state

    // m3u8视频播放时需要保证window对象上必须要有videojs对象
    if (!globalThis.videojs) {
      globalThis.videojs = videojs
    }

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

    // 监听 player ready 事件，确保在播放器完全初始化后再操作
    hlsPlayer.ready(() => {
      if (videoUrl) {
        try {
          hlsPlayer.src({
            type: playerType,
            src: videoUrl
          })

          hlsPlayer.load()

          // 延迟播放，避免 autoplay 被阻止
          setTimeout(() => {
            hlsPlayer.play().catch(e => {
              console.warn('Autoplay failed, user interaction may be required:', e)
            })
          }, 300)
        } catch (error) {
          console.error('Error setting video source:', error)
        }
      }
    })

    projectorVideoDomMap[id] = {
      videoDom,
      hlsPlayer
    }

    return videoDom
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
    state.currentProjector.areaCoords = areaCoords
    state.currentProjector.areaType = type
    _createGraphic(state.currentProjector)
    drawTool.destroy()
    drawTool = null
  }

  function _initProjectorObjects() {
    allProjectedProjectors.value.forEach(projector => {
      _createProjectorObject(projector)
      state.currentProjectedNum++
    })
  }

  function _clearProjectorObjects() {
    allProjectedProjectors.value.forEach(projector => {
      _destroyProjectorObject(projector)
    })
    state.currentProjectedNum = 0
  }

  /**
   * 创建场景投放对象
   *
   * @param projector 投放
   */
  function _createProjectorObject(projector) {
    // 创建场景投放对象
    _createSceneProjectorObject(projector)

    // 当是《输入摄像头参数》时，需要创建观察点相机对象
    if (projector.renderType === 0) {
      _createCameraModelObject(projector)
    }
  }

  /**
   * 创建投放对象
   *
   * @param projector 投放
   */
  function _createSceneProjectorObject(projector) {
    // renderType为0时使用SceneProjectorEx创建投放对象
    //           为1时使用graphicsLayer创建投放对象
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
      showLine,
      areaCoords
    } = projector

    if (renderType === 0) {
      // 输入摄像头参数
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
        showLine
      }
      const projectorObject = new Cesium.SceneProjectorEx(initParams)
      sceneProjectorObjectMap[id] = projectorObject
      // 添加场景投放
      viewer.scene.primitives.add(projectorObject)

      return projectorObject
    } else {
      // 绘制投放面
      // 如果无绘制的坐标则不创建graphic对象，在绘制结束后再创建
      if (areaCoords && areaCoords.length > 0) {
        _createGraphic(projector)
      }
    }

    return null
  }

  async function _createCameraModelObject(projector) {
    const { modelUrl, modelOffset, modelScale } = state
    const { id, cameraPosition, orientation } = projector

    if (modelUrl !== undefined && modelUrl.trim().length > 0) {
      const cameraModelId = id + '_camera'
      if (sceneProjectorCameraModelMap[cameraModelId]) {
        currentSceneProjectorCameraModel = sceneProjectorCameraModelMap[cameraModelId]
      } else {
        const viewPosition = Cesium.Cartesian3.fromDegrees(cameraPosition.x, cameraPosition.y, cameraPosition.z)
        let modelMatrix = _getModelMatrix(viewPosition, orientation, modelOffset)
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
        const cameraModelPosition = _getCameraModelPosition(targetPosition, viewPosition, _boundingSphere.radius)
        modelMatrix = _getModelMatrix(cameraModelPosition, orientation, modelOffset)
        options = {
          id: cameraModelId,
          url: modelUrl,
          modelMatrix,
          scale: modelScale
        }

        modelPrimitive = await Cesium.Model.fromGltfAsync(options)
        currentSceneProjectorCameraModel = viewer.scene.primitives.add(modelPrimitive)
        sceneProjectorCameraModelMap[cameraModelId] = currentSceneProjectorCameraModel

        return currentSceneProjectorCameraModel
      }
    }

    return null
  }

  function _createGraphic(projector) {
    const { id, projectorType, image, videoSource, areaType, areaCoords, heightReference, offsetHeight } = projector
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
   * 销毁投放对象
   */
  function _destroyProjectorObject({ id }) {
    // 投放对象
    const sceneProjector = sceneProjectorObjectMap[id]
    if (sceneProjector) {
      viewer.scene.primitives.remove(sceneProjector)
      delete sceneProjectorObjectMap[id]
    }

    // 相机对象
    const cameraModelId = id + '_camera'
    const cameraModel = sceneProjectorCameraModelMap[cameraModelId]
    if (cameraModel) {
      viewer.scene.primitives.remove(cameraModel)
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
  }

  /**
   * 更新投放性
   *
   * @param projector 场景投放
   * @param isProjected 是否投放
   */
  function _updateProjectorProjected(projector, isProjected) {
    if (projector.isProjected === isProjected) {
      return
    }

    projector.isProjected = isProjected
    if (projector.isProjected) {
      // 投放，则添加
      _createProjectorObject(projector)
      state.currentProjectedNum++
    } else {
      // 不投放，则删除
      _destroyProjectorObject(projector)
      state.currentProjectedNum--
    }
  }

  /**
   * 重置所有操作
   */
  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedProjectors = []
  }

  /**
   * 删除当前图层内的投放
   *
   * @param projector 投放
   */
  function _deleteProjector(projector) {
    const index = currentSelectedLayerProjectorList.value.findIndex(item => item.id === projector.id)
    if (index !== -1) {
      currentSelectedLayerProjectorList.value.splice(index, 1)
      // 删除场景投放对象
      _destroyProjectorObject(projector)
    }
  }

  function _stopDrawElement() {
    // 清除所有事件
    clearAllEvents()

    // 停止绘制对象
    if (drawTool) {
      drawTool.stopDrawing()
      drawTool = null
    }

    // 销毁提示对象
    if (tooltip) {
      tooltip.destroy()
      tooltip = null
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置对数深度缓存状态
    backupLogarithmicDepthBuffer()

    updateLogarithmicDepthBuffer(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原对数深度缓存状态
    restoreLogarithmicDepthBuffer()
  }

  return {
    ...toRefs(state),
    emptyImage,
    currentSelectedLayerProjectorList,
    parametersVisible,
    isSelectedProjectorValid,
    isProjectorSelected,
    isAddMode,
    isEditMode,
    isFullVideoUrl,
    isProjectorMediaResourceValid,
    isProjectorOkEnabled,
    showPreviewDataEmptyImage,
    pagination,
    singleShowMaximumConfirm,
    multiShowMaximumConfirm,
    addShowMaximumConfirm,
    showMaximumConfirmContent,
    getProjectors,
    getCurrentSelectedLayerId,
    clearState,
    clear,
    addLayer,
    editLayer,
    deleteLayer,
    handleEditLayerOk,
    handleEditLayerCancel,
    handleProjectorIconClick,
    handleProjectorSettingClick,
    handleProjectorDeleteClick,
    handleProjectorLocationClick,
    handleProjectorSelectChange,
    handleBatchOperationChange,
    handleAllSelectChange,
    handleBatchProjectorDeleteClick,
    handleMoreOperationClick,
    addProjector,
    handleReturnProjectorList,
    handleRenderTypeChange,
    handleAddProjectorOk,
    handlePickCameraParams,
    onBeforeImageUpload,
    onUpdateImageUrl,
    handleVideoUrlChange,
    handleVideoProtocolChange,
    handleProjectorParameterChange,
    handleCameraPositionChange,
    handleDrawElement,
    handleProjectorHeightChange
  }
}
