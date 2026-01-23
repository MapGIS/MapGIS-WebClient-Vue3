import { reactive, toRefs, onUnmounted, onDeactivated, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { ElevationProfileProps, ElevationProfileEmits } from './types'
import { transformColor } from '@mapgis/webclient-vue3-cesium-utils'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import { useScene, useSceneState, useElement } from '@mapgis/webclient-vue3-cesium-hooks'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import * as echarts from 'echarts'
import profile2dChartOptions from './profile-2d-chart-options'

export const useElevationProfile = (
  props: ElevationProfileProps,
  emit: SetupContext<ElevationProfileEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const { getViewContainer } = useView()
  const { Cesium, viewer, zondy } = useScene()
  const { createViewerElement, destroyViewerElement, getViewerElement } = useElement()
  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()

  // 状态数据
  const state = reactive({
    // 数据类型
    dataType: props.dataType,
    // 剖切线颜色，即用户绘制的线的颜色
    polylineGroundColor: props.polylineGroundColor,
    // 采样精度
    samplePrecision: props.samplePrecision,
    // 是否开启高精度采样
    sampleSceneMostDetail: props.sampleSceneMostDetail,
    // 是否展示剖切面
    showPolygon: props.showPolygon,
    // 剖切面高度
    polygonHeight: props.polygonHeight,
    // 剖切面颜色
    polygonColor: props.polygonColor,
    // 交互线颜色，即用户hover echart图表对应在剖切面上的线的颜色
    interactivePointColor: props.interactivePointColor,
    // 交互点颜色，即用户hover echart图表对应在剖切线上的点的颜色
    interactivePolylineColor: props.interactivePolylineColor,
    chartContainerId: props.chartContainerId,
    maskShow: false,
    maskText: '正在分析中, 请稍等...',
    checkedLayerIds: ''
  })

  // 剖面分析对象
  let currentprofileAnalysis = null
  // 剖面2D图表
  let profile2dChart = null
  // 剖面2D图表容器的类名
  const profile2dChartContainerClassName = 'mapgis-3d-profile__chart'

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  onUnmounted(() => {
    clearState()

    const profile2dChartContainer = getViewerElement(viewer, profile2dChartContainerClassName)
    if (profile2dChartContainer) {
      profile2dChartContainer.removeEventListener('contextmenu', _preventContextMenu)
    }

    destroyViewerElement(viewer, profile2dChartContainerClassName)
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 由于剖面分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    // 如果剖面2D图表为空则创建
    if (profile2dChart === null) {
      _initProfile2dChart()
    }

    // 如果剖面分析对象为空则创建
    if (currentprofileAnalysis === null) {
      currentprofileAnalysis = _createAnalysis()
    }

    const chartOptions = props.chartOptions || profile2dChartOptions()

    profile2dChart.setOption(chartOptions)
    currentprofileAnalysis.profile(_profileStart, _analysisCallBack, _failCallBack)
  }

  /**
   * 清除状态和结果
   */
  function clearState() {
    // 停止绘制
    if (currentprofileAnalysis) {
      currentprofileAnalysis.stopDrawing()
    }

    // 还原场景状态
    _restoreSceneState()
    // 清除剖面分析对象
    _destroyAnalysis()
    // 隐藏剖面2D图表
    _update2dChartVisible(false)
  }

  /**
   * 分析完成的回调函数
   */
  function _analysisCallBack() {
    // 分析完成，关闭遮罩
    state.maskShow = false

    // 显示剖面2D图表
    _update2dChartVisible(true)
  }

  /**
   * 分析失败的回调函数
   */
  function _failCallBack() {
    state.maskShow = false
    message.error('当前场景拾取区域不支持进行高精度采样，建议使用普通采样模式进行采样')
    clearState()
  }
  /**
   * 分析开始的回调函数
   */
  function _profileStart() {
    // 打开遮罩
    state.maskShow = true
  }

  function _update2dChartVisible(visible: boolean) {
    const profile2dChartContainer = getViewerElement(viewer, profile2dChartContainerClassName)

    if (profile2dChartContainer) {
      // 设置可见性
      profile2dChartContainer.style.visibility = visible ? 'visible' : 'hidden'
      profile2dChart.resize()
    }
  }

  // 阻止默认右键菜单事件
  function _preventContextMenu(e: MouseEvent) {
    e.preventDefault()
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    const {
      dataType,
      polygonColor,
      polygonHeight,
      interactivePointColor,
      interactivePolylineColor,
      showPolygon,
      polylineGroundColor,
      samplePrecision,
      sampleSceneMostDetail
    } = state

    return new zondy.cesium.TerrainProfile(viewer, {
      polygonColor: transformColor(Cesium, polygonColor),
      polygonHeight,
      pointColor: transformColor(Cesium, interactivePointColor),
      polyLineColor: transformColor(Cesium, interactivePolylineColor),
      showPolygon,
      polylineGroundColor: transformColor(Cesium, polylineGroundColor),
      samplePrecision,
      sampleSceneMostDetail,
      profileType: dataType,
      echart: profile2dChart,
      // 采样超时时间，设置为30s
      timeout: 30
    })
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentprofileAnalysis) {
      currentprofileAnalysis.destroy()
      currentprofileAnalysis = null
    }
  }

  /**
   * 初始化剖面2D图表
   */
  function _initProfile2dChart() {
    if (state.chartContainerId) {
      profile2dChart = echarts.init(document.getElementById(state.chartContainerId))
    } else {
      // 没有传入容器ID，需要手动创建
      // 调整元素的高宽比与视图的高宽比一致
      const chartDomElement = createViewerElement(viewer, 'div', profile2dChartContainerClassName, 'visibility: hidden')
      const elementHeight = viewer.canvas.height / 4
      const elementWidth = (viewer.canvas.width / viewer.canvas.height) * elementHeight * 2
      chartDomElement.style.height = `${elementHeight}px`
      chartDomElement.style.width = `${elementWidth}px`
      chartDomElement.style.left = `${(viewer.canvas.width - elementWidth) / 2}px`
      chartDomElement.addEventListener('contextmenu', _preventContextMenu)
      profile2dChart = echarts.init(chartDomElement)
    }

    window.onresize = function () {
      //自适应屏幕
      if (profile2dChart) {
        profile2dChart.resize()
      }
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态
    backupDepthTest()
    updateDepthTest(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态
    restoreDepthTest()
  }

  return { ...toRefs(state), maskParentDivElement, analysis, clearState }
}
