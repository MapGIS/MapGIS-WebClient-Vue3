import {
  watch,
  computed,
  reactive,
  toRefs,
  createVNode,
  render,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  onDeactivated
} from 'vue'
import type { SetupContext } from 'vue'
import type { BuildingGrowProps, BuildingGrowEmits, TreeNode, NodeTimeInfo } from './types'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { useScene, useElement } from '@mapgis/webclient-vue3-cesium-hooks'
import { useLayers } from '@mapgis/webclient-vue3-common-hooks'
import buildingGrowPopup from './building-grow-popup.vue'
import dayjs from 'dayjs'

export const useBuildingGrow = (props: BuildingGrowProps, emit: SetupContext<BuildingGrowEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { sceneViewCesium, Cesium, zondy, viewer } = useScene()
  const { layerList, getInnerLayer, getLayerById } = useLayers(sceneViewCesium)
  const { createViewerElement, destroyViewerElement, getViewerElement } = useElement()
  const { LayerType } = zondy.enum

  // 状态数据
  const state = reactive({
    // 下拉框选中的图层id
    selectLayerId: null,
    // 单体建筑图层选择列表
    buildingLayerList: [],
    // 单体建筑生长的树数据平铺后的数组
    flattenTreeList: [] as TreeNode[],
    // 是否展示popup
    showPopup: true,
    // slider数据
    minSlider: 0,
    maxSlider: 0,
    currentSlider: 0,
    // 播放的倍速
    speed: 1,
    // 是否处于暂停状态
    isPause: true,
    // 当前进度下对应的节点key值
    currentNodeKey: '',
    // 当前选择的日期
    currentDate: dayjs(),
    // 根据日期排序后的节点列表
    sortTreeTimeInfoList: [] as NodeTimeInfo[]
  })

  // bim树实例
  let bimTree = null

  // requestAnimationFrame实例
  let raf = null

  // 进度条已经走过的比例
  let currentPercent = 0

  // 动画开始时间
  let startTime = 0

  // 应用上下文
  let appContext = null

  // popup容器
  let popupContainer = null

  // popup容器的类名
  const popupContainerClassName = 'mapgis-3d-building-grow__popup'

  // 分析按钮是否禁用
  const isAnalysisDisabled = computed(() => !state.selectLayerId || !state.sortTreeTimeInfoList.length)

  /**
   * 监听添加到map上的图层变化
   */
  watch(
    () => layerList.value,
    newValue => {
      // 如果当前选中的图层不存在了，则清空选择
      if (!newValue.find(layer => layer.id === state.selectLayerId)) {
        state.selectLayerId = null
      }

      // 获取图层选择列表
      state.buildingLayerList = newValue.filter((layer: Layer) => {
        if (layer.type === LayerType.M3DModelCache) {
          const m3dLayer = getLayerById(layer.id)
          const innerLayer = getInnerLayer(m3dLayer)

          return innerLayer?.version === '2.0' || innerLayer?.version === '2.1'
        }
        return false
      })
    },
    { immediate: true }
  )

  /**
   * 监听列表变化后获取根据日期排序后的节点列表，以及slider信息
   */
  watch(() => state.flattenTreeList, _getSortTreeTimeInfoList)

  /**
   * 监听选中图层的变化
   */
  watch(() => state.selectLayerId, _handleSelectLayerIdChange)

  /**
   * 监听当前进度条的值变化
   */
  watch(
    () => state.currentSlider,
    val => {
      _getCurrentNodeKey(val)
      // 获取data-picker的时间值
      _getCurrentDate(val)
    }
  )

  /**
   * 监听是否显示popup
   */
  watch(
    () => state.showPopup,
    val => {
      if (state.maxSlider && state.maxSlider) {
        _updatePopupVisible(val)
      }
    }
  )

  /**
   * 监听当前进度条对应的key值，显示节点
   */
  watch(() => state.currentNodeKey, _showCurrentNodes)

  // 监听状态变化后渲染popup
  watch(
    () => [state.currentDate, state.currentSlider, state.isPause, state.speed],
    () => {
      _renderPopup()
    }
  )

  onMounted(() => {
    appContext = getCurrentInstance()!.appContext
    _createPopup()

    window.addEventListener('resize', _setPopContainerStyle)
  })

  onUnmounted(() => {
    clearState()

    // 销毁popup
    _destroyPopup()

    window.removeEventListener('resize', _setPopContainerStyle)
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 开始执行单体建筑生长
   */
  function analysis() {
    startGrow()
  }

  function clearState() {
    state.currentSlider = state.maxSlider

    _stopAnimation()
    // 关闭popup
    _updatePopupVisible(false)
  }

  /**
   * 点击播放或者暂停单体建筑生长
   */
  function handlePlayPauseClick() {
    state.isPause = !state.isPause

    if (!state.isPause) {
      if (state.currentSlider >= state.maxSlider) {
        state.currentSlider = 0
      }

      _startAnimation()
    } else {
      _stopAnimation()
    }
  }

  /**
   * 进度条改变
   */
  function onSliderChange(value: number) {
    state.currentSlider = value
    // 进度条已经经过的比例
    currentPercent = (value - state.minSlider) / (state.maxSlider - state.minSlider)
    // 重置开始时间
    startTime = 0
  }

  /**
   * 播放速度改变
   */
  function handleSpeedChange(value: number) {
    state.speed = value

    if (!state.isPause) {
      _startAnimation()
    }
  }

  /**
   * 点击开始生长
   */
  function startGrow() {
    if (state.sortTreeTimeInfoList.length > 0) {
      state.minSlider = state.sortTreeTimeInfoList[0].timestamp
      state.maxSlider = state.sortTreeTimeInfoList[state.sortTreeTimeInfoList.length - 1].timestamp
    }

    // 重置当前时间为slider最小值
    state.currentSlider = state.minSlider
    state.isPause = false

    // 显示popup
    _updatePopupVisible(state.showPopup)

    _startAnimation()
  }

  /**
   * 建筑生长日期选择改变
   */
  function onDatePickerChange(date) {
    state.currentDate = date
    state.currentSlider = date.valueOf()
  }

  /**
   * 清除popup
   */
  function _destroyPopup() {
    destroyViewerElement(viewer, popupContainerClassName)

    popupContainer = null
  }

  /**
   * 停止动画
   */
  function _stopAnimation() {
    if (raf) {
      cancelAnimationFrame(raf)
    }
  }

  /**
   * 开始执行动画
   */
  function _startAnimation() {
    // 总的生长时间
    const totalTime = (props.playTime * 1000) / state.speed
    // 进度条已经经过的比例
    currentPercent = (state.currentSlider - state.minSlider) / (state.maxSlider - state.minSlider)
    // 重置开始时间
    startTime = 0

    const sliderAnimation = (currentTime: number) => {
      startTime = startTime ? startTime : currentTime
      // 执行动画开始经过的时间
      const elapsed = currentTime - startTime

      // 根据总经过的时间计算当前进度
      const progress = Math.min(elapsed / totalTime + currentPercent, 1)

      // 线性插值计算当前值
      state.currentSlider = state.minSlider + (state.maxSlider - state.minSlider) * progress

      // 如果未完成，继续动画
      if (progress < 1) {
        raf = requestAnimationFrame(sliderAnimation)
      } else {
        // 动画完成
        state.isPause = true
      }
    }

    // 取消之前可能存在的动画
    _stopAnimation()

    // 开始动画
    raf = requestAnimationFrame(sliderAnimation)
  }

  /**
   * 获取data-picker的时间值
   */
  function _getCurrentDate(sliderValue: number) {
    state.currentDate = dayjs(sliderValue)
  }

  /**
   * 获取当前进度下对应的节点key值
   */
  function _getCurrentNodeKey(sliderValue: number) {
    for (const item of state.sortTreeTimeInfoList) {
      if (item.timestamp <= sliderValue) {
        state.currentNodeKey = item.key
      } else {
        return
      }
    }
  }

  /**
   * 展示当前进度下对应的节点
   */
  function _showCurrentNodes(newValue: string) {
    const keys: string[] = []
    // 获取当前节点
    const currentNode = state.sortTreeTimeInfoList.find(node => node.key === newValue)

    for (const item of state.sortTreeTimeInfoList) {
      if (item.timestamp <= currentNode.timestamp) {
        keys.push(item.key)
      } else {
        break
      }
    }

    // 显示当前节点
    _showNodesByKeys(keys)
  }

  /**
   * 根据传入的节点key显示节点
   * @param visibleKeys 需要显示的节点key列表
   */
  function _showNodesByKeys(visibleKeys: string[] = []) {
    const allKeys = state.sortTreeTimeInfoList.map(item => item.key)

    // 显示key值对应的节点
    allKeys.forEach(key => {
      const targetNode = bimTree && bimTree.getM3DByName(key)
      const inVisible = visibleKeys.includes(key) ? false : true
      targetNode.forceInvisible = inVisible
    })
  }

  /**
   * 获取根据时间排序的一维数组
   */
  function _getSortTreeTimeInfoList(newTreeList) {
    const validateRegex = /^\d{4}-\d{1,2}-\d{1,2}$/

    const treeKeyList: NodeTimeInfo[] = newTreeList.reduce((acc, node) => {
      if (validateRegex.test(node.key)) {
        acc.push({
          key: node.key,
          timestamp: new Date(node.key).getTime()
        })
      }
      return acc
    }, [])

    state.sortTreeTimeInfoList = treeKeyList.sort((a: NodeTimeInfo, b: NodeTimeInfo) => a.timestamp - b.timestamp)
  }

  /**
   * 选择的图层id变化时
   */
  function _handleSelectLayerIdChange(newValue: string) {
    if (!newValue) {
      state.flattenTreeList = []
      return
    }

    const currentLayer = getLayerById(newValue)
    const currentM3dLayer = getInnerLayer(currentLayer)

    // 组装当前选中节点的一维数组
    _generateTreeList(currentM3dLayer)
  }

  /**
   * 生成扁平化的一维数组
   */
  async function _generateTreeList(m3dLayer) {
    bimTree = Cesium.M3DTree.createM3DTree(m3dLayer, {
      createType: 'ModelLoaded'
    })

    state.flattenTreeList = _parseFlattenTreeData(bimTree)

    function _parseFlattenTreeData(node, parentNode = null, list = []): any {
      const key = node.index || node.nodeName
      const nodeTitle = node.nodeName || node.index

      const currentNode = {
        key,
        title: nodeTitle,
        parentNode,
        children: []
      }

      list.push(currentNode)

      currentNode.children = node.m3dtreeChildren?.length
        ? node.m3dtreeChildren.map(item => _parseFlattenTreeData(item, currentNode, list))
        : []

      return parentNode ? currentNode : list
    }
  }

  /**
   * 显示或者隐藏进度条popup
   */
  function _updatePopupVisible(visible) {
    const popupContainer = getViewerElement(viewer, popupContainerClassName)

    // 设置可见性
    popupContainer.style.display = visible ? 'block' : 'none'
  }

  /**
   * 设置popup样式
   */
  async function _setPopContainerStyle() {
    setTimeout(() => {
      if (popupContainer) {
        const elementWidth = viewer.canvas.width * 0.6
        popupContainer.style.width = `${elementWidth}px`
        popupContainer.style.left = `${(viewer.canvas.width - elementWidth) / 2}px`
      }
    })
  }

  /**
   * 创建popup
   */
  function _createPopup() {
    popupContainer = createViewerElement(viewer, 'div', popupContainerClassName, 'display:none')
    // 设置popup样式
    _setPopContainerStyle()
    // 渲染popup
    _renderPopup()
  }

  /**
   * 渲染popup
   */
  function _renderPopup() {
    const popupVNode = createVNode(buildingGrowPopup, {
      currentDate: state.currentDate,
      minSlider: state.minSlider,
      maxSlider: state.maxSlider,
      currentSlider: state.currentSlider,
      isPause: state.isPause,
      speed: state.speed,
      timeFormat: props.timeFormat,
      onDatePickerChange,
      onSliderChange,
      onPlayPauseClick: handlePlayPauseClick,
      onSpeedChange: handleSpeedChange
    })

    popupVNode.appContext = appContext

    render(popupVNode, popupContainer)
  }

  return {
    ...toRefs(state),
    isAnalysisDisabled,
    analysis,
    clearState
  }
}
