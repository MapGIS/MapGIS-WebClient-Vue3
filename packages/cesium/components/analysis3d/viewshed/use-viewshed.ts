import { reactive, toRefs, onUnmounted, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { ViewshedProps, ViewshedEmits } from './types'
import { useScene, useMouseEvent, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'

/**
 * 1. 支持多可视域分析，提示可视率
 * 2. 点击分析按钮时，注册事件，点击鼠标右键，清除事件
 * 3. 点击分析按钮后的第一次左键点击，设置观察者位置，并创建可视域分析对象
 * 4. 在鼠标移动过程中，会以鼠标位置作为目标点，与观察者进行分析
 * 5. 点击鼠标右键时，清除事件
 * 6. 再次点击分析按钮，后续与2一致
 * 7. 点击清除按钮时，清除事件，清除可视域分析对象，清除观察者
 */
export const useViewshed = (props: ViewshedProps, emit: SetupContext<ViewshedEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { onClick, onMouseMove, onRightClick, clearAllEvents } = useMouseEvent()
  const {
    backupDepthTest,
    updateDepthTest,
    restoreDepthTest,
    backupLogarithmicDepthBuffer,
    updateLogarithmicDepthBuffer,
    restoreLogarithmicDepthBuffer,
    backupFarToNearRatio,
    updateFarToNearRatio,
    restoreFarToNearRatio
  } = useSceneState()

  // 状态数据
  const state = reactive({
    observerLocation: null,
    additionalHeight: props.additionalHeight,
    horizontalAngle: props.horizontalAngle,
    verticalAngle: props.verticalAngle,
    visibleColor: props.visibleColor,
    invisibleColor: props.invisibleColor,
    hintLineColor: props.hintLineColor,
    hintSurfaceColor: props.hintSurfaceColor,
    heading: 0,
    pitch: 0,
    radius: 0
  })

  // 可视域分析对象数组
  let viewshedAnalysisArray = []
  // 当前的可视域分析对象
  let currentViewshedAnalysis = null
  // 通视分析提示
  let tooltip = null
  // 是否在交互中
  let isInteracting = false

  watch(
    () => state.additionalHeight,
    (newVal, oldVal) => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.viewPosition = _elevateCartesian(currentViewshedAnalysis.viewPosition, newVal - oldVal)
      }
    }
  )

  watch(
    () => state.horizontalAngle,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.horizontAngle = state.horizontalAngle
      }
    }
  )

  watch(
    () => state.verticalAngle,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.verticalAngle = state.verticalAngle
      }
    }
  )

  watch(
    () => state.visibleColor,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.visibleColor = Cesium.Color.fromCssColorString(state.visibleColor)
      }
    }
  )

  watch(
    () => state.invisibleColor,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.unVisibleColor = Cesium.Color.fromCssColorString(state.invisibleColor)
      }
    }
  )

  watch(
    () => state.hintLineColor,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.fanLineColor = Cesium.Color.fromCssColorString(state.hintLineColor)
      }
    }
  )

  watch(
    () => state.hintSurfaceColor,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.fanColor = Cesium.Color.fromCssColorString(state.hintSurfaceColor)
      }
    }
  )

  watch(
    () => state.heading,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.heading = state.heading
      }
    }
  )

  watch(
    () => state.pitch,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.pitch = state.pitch
      }
    }
  )

  watch(
    () => state.radius,
    () => {
      if (currentViewshedAnalysis) {
        currentViewshedAnalysis.viewRadius = state.radius
      }
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    // 创建提示对象
    if (tooltip === null) {
      tooltip = new zondy.cesium.Tooltip(viewer.container, {})
    }

    // 注册系列事件
    onClick(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (cartesian) {
        if (!isInteracting) {
          // 更新UI上的观察者位置
          _updateObserverLocation(cartesian)
          // 创建可视域分析对象
          currentViewshedAnalysis = _createAnalysis(_elevateCartesian(cartesian, state.additionalHeight))
          viewshedAnalysisArray.push(currentViewshedAnalysis)

          // 设置交互标志
          isInteracting = true
        }
      }
    })
    onMouseMove(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (isInteracting && currentViewshedAnalysis && cartesian) {
        // 设置目标点
        currentViewshedAnalysis.targetPosition = cartesian
        if (tooltip) {
          tooltip.showAt(e.position, '点击左键确认观察者位置，移动鼠标确认目标位置，点击右键结束分析')
        }
      }
    })
    onRightClick(() => {
      // 清除所有事件
      clearAllEvents()
      // 销毁提示对象
      if (tooltip) {
        tooltip.destroy()
        tooltip = null
      }

      // 分析结束后获取方位角、俯仰角和可视距离信息
      const { heading, pitch, viewRadius } = currentViewshedAnalysis

      state.heading = Number(heading.toFixed(2))
      state.pitch = Number(pitch.toFixed(2))
      state.radius = parseInt(viewRadius)

      // 设置交互标志
      isInteracting = false
    })
  }

  function clearState() {
    // 清除所有事件
    clearAllEvents()
    // 还原场景状态
    _restoreSceneState()
    // 清除分析对象
    _destroyAnalysis()
    // 销毁提示对象
    if (tooltip) {
      tooltip.destroy()
      tooltip = null
    }
    // 重新初始化交互标志
    isInteracting = false
    // 清空UI上的观察者位置
    state.observerLocation = null
    // 重置
    state.heading = 0
    state.pitch = 0
    state.radius = 0
  }

  /**
   * 创建分析对象
   * @param viewPosition  观察者位置（未抬高的位置，由通视分析内部根据附加高度自行抬高）
   * @returns 分析对象
   */
  function _createAnalysis(viewPosition) {
    // 初始化分析对象
    const viewshedAnalysis = new Cesium.ViewshedAnalysis()
    viewer.scene.visualAnalysisManager.add(viewshedAnalysis)

    viewshedAnalysis.horizontAngle = state.horizontalAngle
    viewshedAnalysis.verticalAngle = state.verticalAngle
    viewshedAnalysis.visibleColor = Cesium.Color.fromCssColorString(state.visibleColor)
    viewshedAnalysis.unVisibleColor = Cesium.Color.fromCssColorString(state.invisibleColor)
    viewshedAnalysis.fanLineColor = Cesium.Color.fromCssColorString(state.hintLineColor)
    viewshedAnalysis.fanColor = Cesium.Color.fromCssColorString(state.hintSurfaceColor)
    viewshedAnalysis.viewPosition = viewPosition

    // 设置渲染通道为瓦片覆盖物渲染后：Cesium.Pass.AFTER_TILE_CLASSIFICATION
    viewshedAnalysis.pass = Cesium.Pass.AFTER_TILE_CLASSIFICATION

    return viewshedAnalysis
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    viewshedAnalysisArray.forEach(viewshedAnalysis => {
      viewer.scene.visualAnalysisManager.remove(viewshedAnalysis)
    })
    viewshedAnalysisArray = []

    // 重新初始化当前分析对象
    currentViewshedAnalysis = null
  }

  /**
   * 更新观察者位置，需要根据附加高度进行调整
   * @param cartesian 笛卡尔坐标
   */
  function _updateObserverLocation(cartesian) {
    // 将笛卡尔坐标转换为地理坐标
    const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian)
    // 抬高观察者
    cartographic.height += state.additionalHeight
    // 转经纬度坐标
    const lat = Cesium.Math.toDegrees(cartographic.latitude)
    const lng = Cesium.Math.toDegrees(cartographic.longitude)
    const height = cartographic.height
    const lngStr = `${lng.toFixed(4)}°`
    const latStr = `${lat.toFixed(4)}°`
    const heightStr = `${height.toFixed(2)}m`
    state.observerLocation = `${lngStr},${latStr},${heightStr}`
  }

  /**
   * 沿地球表面法线方向抬高Cartesian3坐标
   * @param {Cesium.Cartesian3} cartesian - 原始三维坐标
   * @param {number} heightOffset - 抬高距离（单位：米）
   * @returns {Cesium.Cartesian3} 抬高后的新坐标
   */
  function _elevateCartesian(cartesian, heightOffset) {
    // 将笛卡尔坐标转换为地理坐标
    const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian)
    // 抬高观察者
    cartographic.height += heightOffset
    // 地理坐标转笛卡尔坐标
    return Cesium.Cartographic.toCartesian(cartographic)
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态、对数深度缓存状态、远近比
    backupDepthTest()
    backupLogarithmicDepthBuffer()
    backupFarToNearRatio()

    // 启用logarithmicDepthBuffer并适当调整farToNearRatio提高大规模或远距离可视域分析的精度
    updateDepthTest(true)
    updateLogarithmicDepthBuffer(true)
    updateFarToNearRatio(1000000)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态、对数深度缓存状态、远近比
    restoreDepthTest()
    restoreLogarithmicDepthBuffer()
    restoreFarToNearRatio()
  }

  return { ...toRefs(state), analysis, clearState }
}
