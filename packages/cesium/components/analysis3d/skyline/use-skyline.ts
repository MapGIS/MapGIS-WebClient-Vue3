import { reactive, toRefs, onUnmounted, watch, onDeactivated, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SkylineProps, SkylineEmits } from './types'
import { getCameraPosition } from '@mapgis/webclient-vue3-cesium-utils'
import { useScene, useSceneState, useElement } from '@mapgis/webclient-vue3-cesium-hooks'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import * as echarts from 'echarts'
import skyline2dChartOptions from './skyline-2d-chart-options'

export const useSkyline = (props: SkylineProps, emit: SetupContext<SkylineEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the and 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { getViewContainer } = useView()
  const { zondy, Cesium, viewer } = useScene()
  const {
    backupDepthTest,
    updateDepthTest,
    restoreDepthTest,
    backupLogarithmicDepthBuffer,
    updateLogarithmicDepthBuffer,
    restoreLogarithmicDepthBuffer
  } = useSceneState()
  const { createViewerElement, destroyViewerElement, getViewerElement } = useElement()

  // 状态数据
  const state = reactive({
    observerLocation: null,
    lineWidth: props.lineWidth,
    skylineColor: props.skylineColor,
    chartContainerId: props.chartContainerId,
    show2d: true,
    maskShow: false,
    maskText: '正在分析中, 请稍等...'
  })

  // 当前的天际线分析对象
  let currentSkylineAnalysis = null
  // 天际线2D图表
  let skyline2dChart = null
  // 天际线2D图表容器的类名
  const skyline2dChartContainerClassName = 'mapgis-3d-skyline__chart'

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  watch(
    () => state.lineWidth,
    () => {
      if (currentSkylineAnalysis) {
        currentSkylineAnalysis.lineWidth = state.lineWidth
      }
    }
  )

  watch(
    () => state.skylineColor,
    () => {
      if (currentSkylineAnalysis) {
        const newColor = Cesium.Color.fromCssColorString(state.skylineColor)
        currentSkylineAnalysis.color = newColor
      }
    }
  )

  watch(
    () => state.show2d,
    () => {
      if (currentSkylineAnalysis) {
        _update2dChartVisible(state.show2d)
      }
    }
  )

  onUnmounted(() => {
    clearState()
    destroyViewerElement(viewer, skyline2dChartContainerClassName)
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 由于天际线分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    // 更新UI上的观察者位置
    _updateObserverLocation()

    // 如果天际线2D图表为空则创建
    if (skyline2dChart === null) {
      _initSkyline2dChart()
    }

    // 如果天际线分析对象为空则创建
    if (currentSkylineAnalysis === null) {
      currentSkylineAnalysis = _createAnalysis()
    }
  }

  function clearState() {
    // 还原场景状态
    _restoreSceneState()
    // 清除天际线分析对象
    _destroyAnalysis()
    // 隐藏天际线2D图表
    _update2dChartVisible(false)
    // 清空UI上的观察者位置
    state.observerLocation = null
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    // 打开遮罩
    state.maskShow = true

    // 初始化天际线分析对象
    const skylineAnalysis = new zondy.cesium.SkyLineAnalysis({
      scene: viewer.scene,
      color: Cesium.Color.fromCssColorString(state.skylineColor),
      lineWidth: state.lineWidth,
      analysisEndCallBack: _analysisCallBack
    })
    viewer.scene.visualAnalysisManager.add(skylineAnalysis)

    return skylineAnalysis
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentSkylineAnalysis) {
      viewer.scene.visualAnalysisManager.remove(currentSkylineAnalysis)

      // 重新初始化当前分析对象
      currentSkylineAnalysis = null
    }
  }

  /**
   * 更新观察者位置
   */
  function _updateObserverLocation() {
    const position = getCameraPosition(Cesium, viewer)
    if (position) {
      const { lng, lat, height } = position
      const lngStr = `${lng.toFixed(4)}°`
      const latStr = `${lat.toFixed(4)}°`
      const heightStr = `${height.toFixed(2)}m`
      state.observerLocation = `${lngStr},${latStr},${heightStr}`
    }
  }

  function _analysisCallBack({ positions2D = [] }) {
    // 分析完成，关闭遮罩
    state.maskShow = false
    // 显示天际线2D图表
    if (state.show2d) {
      _update2dChartVisible(true)
    }
    skyline2dChart.clear()
    skyline2dChart.showLoading()
    skyline2dChart.setOption(skyline2dChartOptions(_getChartOptions(positions2D)))
    skyline2dChart.resize()
    skyline2dChart.hideLoading()
  }

  /**
   * 获取二维天际线图表的xy轴信息
   */
  function _getChartOptions(positions2D) {
    const { canvas } = viewer
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    return positions2D.reduce(
      ({ x, y }, v) => {
        x.push((1 - v.x / w).toFixed(8))
        y.push((1 - v.y / h).toFixed(8))
        return {
          x,
          y
        }
      },
      {
        x: [],
        y: []
      }
    )
  }

  function _update2dChartVisible(visible) {
    const skyline2dChartContainer = getViewerElement(viewer, skyline2dChartContainerClassName)

    if (skyline2dChartContainer) {
      // 设置可见性
      skyline2dChartContainer.style.display = visible ? 'block' : 'none'
      skyline2dChart.resize()
    }
  }

  /**
   * 初始化天际线2D图表
   */
  function _initSkyline2dChart() {
    if (state.chartContainerId) {
      skyline2dChart = echarts.init(document.getElementById(state.chartContainerId))
    } else {
      // 没有传入容器ID，需要手动创建
      // 调整元素的高宽比与视图的高宽比一致
      const chartDomElement = createViewerElement(viewer, 'div', skyline2dChartContainerClassName, 'display:none')
      const elementHeight = viewer.canvas.height / 4
      const elementWidth = (viewer.canvas.width / viewer.canvas.height) * elementHeight
      chartDomElement.style.height = `${elementHeight}px`
      chartDomElement.style.width = `${elementWidth}px`
      chartDomElement.style.left = `${(viewer.canvas.width - elementWidth) / 2}px`

      skyline2dChart = echarts.init(chartDomElement)
    }

    window.onresize = function () {
      //自适应屏幕
      if (skyline2dChart) {
        skyline2dChart.resize()
      }
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态、对数深度缓存状态
    backupDepthTest()
    backupLogarithmicDepthBuffer()

    // 启用logarithmicDepthBuffer
    updateDepthTest(true)
    updateLogarithmicDepthBuffer(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态、对数深度缓存状态
    restoreDepthTest()
    restoreLogarithmicDepthBuffer()
  }

  return { ...toRefs(state), maskParentDivElement, analysis, clearState }
}
