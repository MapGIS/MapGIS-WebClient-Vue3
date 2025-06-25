import { reactive, toRefs, onUnmounted, computed, toRaw, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { SceneViewpointManagerProps, SceneViewpointManagerEmits } from './types'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { cloneDeep } from 'lodash-es'
import useClipboard from 'vue-clipboard3'

export const useSceneViewpointManager = (
  props: SceneViewpointManagerProps,
  emit: SetupContext<SceneViewpointManagerEmits>['emit'],
  newViewpointGroupNameInputRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { toClipboard } = useClipboard()

  // 状态数据
  const state = reactive({
    // 视点命令列表
    commands: props.commands,
    // 视点组列表
    viewpoints: props.viewpoints,
    // 默认选中的视点组id
    currentSelectedViewpointGroupId: undefined,
    // 当前模式：List、Edit、Add
    mode: '',
    // 添加视点组的名称
    newViewpointGroupName: undefined,
    // 编辑的视点组id
    editViewpointGroupId: undefined,
    // 编辑的视点组名称
    editViewpointGroupName: undefined,
    // 是否开启批量操作
    batchOperation: false,
    // 当前视点组内选择的视点列表
    currentSelectedViewpoints: [],
    // 当前视点
    currentViewpoint: null,
    // 批量操作是否全部勾选
    allSelect: false,
    // 当前视点中相机视角信息是否更新
    currentCameraViewUpdate: false
  })

  // setTimeout定时器列表
  let timerList = []

  // 默认展示的视点命令列表
  const defualtViewpointCommands = [
    {
      id: 'flyTo',
      label: '飞行',
      icon: 'mapgis-play-circle',
      action: handleViewpointFlyToClick
    },
    {
      id: 'edit',
      label: '编辑',
      icon: 'mapgis-edit',
      action: handleViewpointEditClick
    },
    {
      id: 'delete',
      label: '删除',
      icon: 'mapgis-delete',
      action: handleViewpointDeleteClick
    }
  ]

  // 默认的视点对象参数
  const defaultViewpointParameters = {
    image: undefined,
    destination: {
      x: 0,
      y: 0,
      z: 0
    },
    orientation: {
      heading: 0,
      pitch: 0,
      roll: 0
    },
    duration: 2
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

  // 视点命令列表
  const viewpointCommands = computed(() => {
    const { commands } = state
    return commands.map(command => {
      const defualtCommand = defualtViewpointCommands.find(item => item.id === command.id)
      return defualtCommand || command
    })
  })

  // 当前选中视点组的视点列表
  const currentViewpointList = computed(() => {
    const { viewpoints, currentSelectedViewpointGroupId } = state
    const findViewpointGroup = viewpoints.find(item => item.id === currentSelectedViewpointGroupId)
    return findViewpointGroup?.items || []
  })

  // 当前是否为新增或编辑状态
  const parametersVisible = computed(() => {
    return state.mode === 'Edit' || state.mode === 'Add'
  })

  // 当前是否为添加视点
  const isAddMode = computed(() => {
    return state.mode === 'Add'
  })

  // 当前视点是否被勾选
  const isViewpointSelected = computed(() => {
    return function (viewpoint) {
      return state.currentSelectedViewpoints.find(item => item.id === viewpoint.id) !== undefined
    }
  })

  // 当前批量操作勾选的视点是否有效
  const isSelectedViewpointValid = computed(() => {
    return state.currentSelectedViewpoints.length > 0
  })

  onUnmounted(() => {
    clear()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 获取视点组列表
   *
   * @returns 视点组列表
   */
  function getViewpoints() {
    return toRaw(state.viewpoints)
  }

  function clearState() {
    _clearTimer()
  }

  function clear() {
    clearState()

    state.viewpoints = []
    state.currentSelectedViewpoints = []
    state.currentSelectedViewpointGroupId = ''
    state.mode = ''
  }

  /**
   * 添加视点组
   *
   * @param e 事件对象
   */
  function addViewpointGroup(e) {
    // 阻止默认事件
    e.preventDefault()

    // 默认的视点组对象
    const viewpointGroup = {
      id: uuid(),
      name: state.newViewpointGroupName || `飞行视点组${state.viewpoints.length + 1}`,
      items: []
    }

    // 将该视点组放入到整个视点组列表中
    state.viewpoints.push(viewpointGroup)

    // 默认选择新添加的视点组
    state.currentSelectedViewpointGroupId = viewpointGroup.id

    // 添加完毕后重置新增视点组的名称，并确保其获取焦点，可以连续输入
    state.newViewpointGroupName = ''
    setTimeout(() => {
      newViewpointGroupNameInputRef.value?.focus()
    }, 0)
  }

  /**
   * 根据ID编辑视点组，这里只编辑视点组名称
   *
   * @param id 视点组ID
   */
  function editViewpointGroup(id) {
    // 设置当前编辑图层的ID
    state.editViewpointGroupId = id
    // 设置当前编辑图层的名称
    const findViewpointGroup = state.viewpoints.find(item => item.id === id)
    state.editViewpointGroupName = findViewpointGroup.name
  }

  /**
   * 根据ID删除视点组
   *
   * @param id 图层ID
   */
  function deleteViewpointGroup(id) {
    // 删除对应id的视点组
    state.viewpoints = state.viewpoints.filter(item => item.id !== id)
    // 如果删除的正好是选择的图层，那么需要选择重置为undefined
    if (state.currentSelectedViewpointGroupId === id) {
      state.currentSelectedViewpointGroupId = undefined
    }
  }

  /**
   * 确定编辑视点组
   *
   * @param e 事件对象
   */
  function handleEditViewpointGroupOk(e) {
    // 阻止事件冒泡
    e.stopPropagation()
    // 拿到视点组列表、当前编辑视点组的ID和名称
    const { viewpoints, editViewpointGroupId, editViewpointGroupName } = state

    // editViewpointGroupName值为空时不关闭编辑界面
    if (editViewpointGroupName !== undefined && editViewpointGroupName.trim().length > 0) {
      const findViewpointGroup = viewpoints.find(item => item.id === editViewpointGroupId)
      // 设置编辑视点组的名称
      findViewpointGroup.name = editViewpointGroupName

      // 重置编辑视点组信息
      state.editViewpointGroupId = undefined
      state.editViewpointGroupName = undefined
    }
  }

  /**
   * 取消编辑视点组
   *
   * @param e 事件对象
   */
  function handleEditViewpointGroupCancel(e) {
    // 阻止事件冒泡
    e.stopPropagation()

    // 重置编辑视点组信息
    state.editViewpointGroupId = undefined
    state.editViewpointGroupName = undefined
  }

  /**
   * 点击对应视点命令列表
   *
   * @param action 方法名
   * @param viewpoint 当前视点
   */
  function handleCommandClick(action, viewpoint) {
    action(viewpoint)
  }

  /**
   * 飞行到目标视点
   *
   * @param viewpoint 当前视点
   */
  function handleViewpointFlyToClick(viewpoint) {
    // 先清除已记录的定时器
    _clearTimer()
    const {
      destination: { x, y, z },
      orientation: { heading, pitch, roll },
      duration
    } = viewpoint

    viewer.scene.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(x, y, z),
      orientation: {
        heading: Cesium.Math.toRadians(heading),
        pitch: Cesium.Math.toRadians(pitch),
        roll: Cesium.Math.toRadians(roll)
      },
      duration
    })
  }

  /**
   * 编辑目标视点
   *
   * @param viewpoint 当前视点
   */
  function handleViewpointEditClick(viewpoint) {
    state.mode = 'Edit'
    state.currentViewpoint = cloneDeep(viewpoint)
  }

  /**
   * 删除目标视点
   *
   * @param viewpoint 当前视点
   */
  function handleViewpointDeleteClick(viewpoint) {
    const index = currentViewpointList.value.findIndex(item => item.id === viewpoint.id)
    if (index !== -1) {
      currentViewpointList.value.splice(index, 1)
    }
  }

  /**
   * 视点选择变化
   *
   * @param viewpoint 视点
   * @param event 事件
   */
  function handleViewpointSelectChange(viewpoint, event) {
    // 在当前勾选的视点列表中查找当前视点的下标
    const findIndex = state.currentSelectedViewpoints.findIndex(item => item.id === viewpoint.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedViewpoints.push(viewpoint)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedViewpoints.splice(findIndex, 1)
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
      currentViewpointList.value.length !== 0 &&
      (pagination.current - 1) * pagination.pageSize >= currentViewpointList.value.length
    ) {
      pagination.current -= 1
    }

    // 全部取消选择
    state.currentSelectedViewpoints = []
    if (event.target.checked) {
      // 全部选择
      state.currentSelectedViewpoints.push(
        ...currentViewpointList.value.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    }
  }

  /**
   * 批量删除选择的视点
   */
  function handleBatchViewpointDeleteClick() {
    // 从当前视点列表中删除勾选的视点
    state.currentSelectedViewpoints.forEach(viewpoint => {
      const index = currentViewpointList.value.findIndex(item => item.id === viewpoint.id)
      if (index !== -1) {
        currentViewpointList.value.splice(index, 1)
      }
    })
    // 重置勾选操作
    _resetAllOperations()
  }

  /**
   * 当前视点组飞行
   */
  function handleViewpointGroupFlyTo() {
    // 先清除已记录的定时器
    _clearTimer()

    let time = 0

    for (let i = 0; i < currentViewpointList.value.length; i++) {
      let viewpoint = currentViewpointList.value[i - 1]
      if (viewpoint) {
        time += Number(viewpoint.duration)
      }

      viewpoint = currentViewpointList.value[i]
      const {
        destination: { x, y, z },
        orientation: { heading, pitch, roll },
        duration
      } = viewpoint

      const timer = setTimeout(() => {
        viewer.scene.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(x, y, z),
          orientation: {
            heading: Cesium.Math.toRadians(heading),
            pitch: Cesium.Math.toRadians(pitch),
            roll: Cesium.Math.toRadians(roll)
          },
          duration
        })
      }, 1000 * time)
      // 记录定时器
      timerList.push(timer)
    }
  }

  /**
   * 添加视点
   */
  function addViewpoint() {
    state.mode = 'Add'
    state.currentViewpoint = {
      id: uuid(),
      name: `视点_${currentViewpointList.value.length + 1}`,
      ...cloneDeep(defaultViewpointParameters)
    }

    _getCurrentCameraView()
  }

  /**
   * 返回视点列表
   */
  function handleReturnViewpointList() {
    // 设置当前的模式为视点列表
    state.mode = 'List'
    // 重置currentViewpoint
    state.currentViewpoint = null
    // 重置视点视角状态是否更新状态
    state.currentCameraViewUpdate = false
  }

  /**
   * 确定当前视点组添加视点
   */
  function handleAddViewpointOk() {
    const { currentViewpoint } = state

    // 如果是新增视点直接进行添加，编辑视点则直接替换
    if (isAddMode.value) {
      currentViewpointList.value.push(currentViewpoint)
    } else {
      const index = currentViewpointList.value.findIndex(item => item.id === currentViewpoint.id)
      currentViewpointList.value.splice(index, 1, currentViewpoint)
    }

    // 返回视点列表
    handleReturnViewpointList()
  }

  /**
   * 截图
   */
  function handleScreenshot() {
    viewer.render()

    const reImg = zondy.cesium.ReImg.fromCanvas(viewer.canvas)
    state.currentViewpoint.image = reImg.toBase64()
  }

  /**
   * 文件上传beforeImageUpload
   * @param file 文件对象
   */
  function onBeforeImageUpload(file) {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      state.currentViewpoint.image = reader.result
    }
    return false
  }

  /**
   * 复制当前视点相机视角
   */
  function handleCopyCameraView() {
    const { destination, orientation } = state.currentViewpoint

    toClipboard(JSON.stringify({ destination, orientation }))
  }

  /**
   * 更新当前视点相机视角
   */
  function handleUpdateCameraView() {
    _getCurrentCameraView()

    state.currentCameraViewUpdate = true
  }

  /**
   * 重置所有操作
   */
  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedViewpoints = []
  }

  /**
   * 获取当前相机视角
   */
  function _getCurrentCameraView() {
    const { destination, orientation } = state.currentViewpoint

    const cartesian3 = viewer.camera.position
    const ellipsoid = viewer.scene.globe.ellipsoid
    const cartographic = ellipsoid.cartesianToCartographic(cartesian3)
    // 获取经纬度、高度
    const longitude = Cesium.Math.toDegrees(cartographic.longitude)
    const latitude = Cesium.Math.toDegrees(cartographic.latitude)
    const height = parseFloat(cartographic.height.toFixed(3))

    destination.x = longitude
    destination.y = latitude
    destination.z = height

    // 获取朝向
    const heading = Cesium.Math.toDegrees(viewer.camera.heading)
    const pitch = Cesium.Math.toDegrees(viewer.camera.pitch)
    const roll = Cesium.Math.toDegrees(viewer.camera.roll)

    orientation.heading = heading
    orientation.pitch = pitch
    orientation.roll = roll
  }

  /**
   * 清除已存在的视点跳转定时器
   */
  function _clearTimer() {
    timerList.forEach(timer => {
      clearTimeout(timer)
    })
    timerList = []
  }

  return {
    ...toRefs(state),
    currentViewpointList,
    parametersVisible,
    viewpointCommands,
    isSelectedViewpointValid,
    isViewpointSelected,
    pagination,
    emptyImage,
    getViewpoints,
    clearState,
    clear,
    addViewpointGroup,
    editViewpointGroup,
    deleteViewpointGroup,
    handleEditViewpointGroupOk,
    handleEditViewpointGroupCancel,
    handleBatchOperationChange,
    handleCommandClick,
    handleViewpointSelectChange,
    handleAllSelectChange,
    handleBatchViewpointDeleteClick,
    handleViewpointGroupFlyTo,
    addViewpoint,
    handleReturnViewpointList,
    handleScreenshot,
    onBeforeImageUpload,
    handleCopyCameraView,
    handleUpdateCameraView,
    handleAddViewpointOk
  }
}
