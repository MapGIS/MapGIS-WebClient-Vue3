import { reactive, toRefs, onUnmounted, watch, onDeactivated, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { SightlineProps, SightlineEmits } from './types'
import { useScene, useMouseEvent, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

/**
 * 1. 点击分析按钮时，注册事件，点击鼠标右键，清除事件
 * 2. 如果是注册事件后的第一次左键点击，会查看观察者是否存在，如果不存在则创建，同时创建通视分析对象
 * 3. 在鼠标移动过程中，会以鼠标位置作为目标点，与观察者进行分析，再次点击坐标左键时，会创建新的通视分析对象
 *    以之前的观察者作为观察者
 * 4. 继续移动鼠标时，以鼠标位置为目标点进行分析，后续跟3一致
 * 5. 点击鼠标右键时，清除事件
 * 6. 再次点击分析按钮时，因为之前已经存在观察者，所以直接场景通视分析对象，后续流程与3一致
 * 7. 点击清除按钮时，清除事件，清除通视分析对象，清除观察者
 **/
export const useSightline = (props: SightlineProps, emit: SetupContext<SightlineEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { getViewContainer } = useView()
  const { zondy, Cesium, viewer } = useScene()
  const { onClick, onMouseMove, onRightClick, clearAllEvents } = useMouseEvent()
  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()

  // 状态数据
  const state = reactive({
    observerLocation: null,
    additionalHeight: props.additionalHeight,
    lineWidth: props.lineWidth,
    visibleColor: props.visibleColor,
    invisibleColor: props.invisibleColor,
    hintLineColor: props.hintLineColor,
    hintSurfaceColor: props.hintSurfaceColor,
    maskShow: false,
    maskText: '正在分析中, 请稍等... 0%'
  })

  // 通视分析对象数组（因目前的通视分析不支持多个目标点，所以采用多个通视分析对象来模拟围绕一个观察者的多方向通视分析效果）
  let sightlineAnalysisArray = []
  // 当前的通视分析对象
  let currentSightlineAnalysis = null
  // 是否是第一次鼠标左键点击
  let isFirstLeftClick = true
  // 观察者位置（笛卡尔坐标，传递给通视分析对象）
  let viewPosition = null
  // 通视分析提示
  let tooltip = null
  // 环形通视分析绘制工具
  let omnidirectionalDrawTool = null

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  watch(
    () => state.additionalHeight,
    () => {
      sightlineAnalysisArray.forEach(sightlineAnalysis => {
        sightlineAnalysis.exHeight = state.additionalHeight
        sightlineAnalysis.executeAnalysis()
      })
    }
  )

  watch(
    () => state.visibleColor,
    () => {
      sightlineAnalysisArray.forEach(sightlineAnalysis => {
        sightlineAnalysis.visibleColor = Cesium.Color.fromCssColorString(state.visibleColor)
      })
    }
  )

  watch(
    () => state.invisibleColor,
    () => {
      sightlineAnalysisArray.forEach(sightlineAnalysis => {
        sightlineAnalysis.unvisibleColor = Cesium.Color.fromCssColorString(state.invisibleColor)
      })
    }
  )

  watch(
    () => state.lineWidth,
    () => {
      sightlineAnalysisArray.forEach(sightlineAnalysis => {
        sightlineAnalysis.width = state.lineWidth
      })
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

    // 如果存在观察者位置，直接创建通视分析对象
    if (viewPosition) {
      // 更新UI上的观察者位置
      _updateObserverLocation(viewPosition)
      // 创建通视分析对象
      currentSightlineAnalysis = _createAnalysis(viewPosition)
      sightlineAnalysisArray.push(currentSightlineAnalysis)
    }

    // 创建提示对象
    if (tooltip === null) {
      tooltip = new zondy.cesium.Tooltip(viewer.container, {})
    }

    // 注册系列事件
    onClick(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (cartesian) {
        if (isFirstLeftClick) {
          // 如果是第一次，则更新UI上的实际观察者，并创建通视分析对象
          isFirstLeftClick = false
          if (viewPosition === null) {
            // 保存观察者位置
            viewPosition = cartesian
            // 更新UI上的观察者位置
            _updateObserverLocation(viewPosition)
          }
          // 创建通视分析对象
          currentSightlineAnalysis = _createAnalysis(viewPosition)
          sightlineAnalysisArray.push(currentSightlineAnalysis)
        } else {
          // 不是第一次的时候，开启下一个通视分析对象
          currentSightlineAnalysis = _createAnalysis(viewPosition)
          sightlineAnalysisArray.push(currentSightlineAnalysis)
        }
      }
    })
    onMouseMove(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (currentSightlineAnalysis && cartesian) {
        // 设置目标点
        currentSightlineAnalysis.targetPosition = cartesian
        if (tooltip) {
          tooltip.showAt(
            e.position,
            '点击左键确认观察者位置，再次点击左键确认目标位置，移动鼠标后再次点击左键确认新的目标位置，点击右键结束分析'
          )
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
      // 置空
      currentSightlineAnalysis = null
    })
  }

  function omnidirectionalAnalysis() {
    if (omnidirectionalDrawTool == null) {
      // 备份和更新场景状态
      _backupAndUpdateSceneState()

      omnidirectionalDrawTool = new zondy.cesium.DrawElement(viewer)
      const cesiumColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      omnidirectionalDrawTool.setGroundPrimitiveType('BOTH')
      omnidirectionalDrawTool.startDrawingCircle({
        color: cesiumColor,
        callback(result) {
          // 绘制圆结束，进入回调，得到中心点与半径，调用通视分析的环形分析接口得到结果
          omnidirectionalDrawTool.setGroundPrimitiveType('NONE')
          omnidirectionalDrawTool.stopDrawing()

          // 更新UI上的观察者位置
          _updateObserverLocation(result.center)

          // 创建环形通视分析对象
          currentSightlineAnalysis = _createAnalysis(result.center)
          sightlineAnalysisArray.push(currentSightlineAnalysis)

          // 开始分析
          currentSightlineAnalysis.lookAroundAnalysis({
            viewPosition: result.center,
            radius: result.radius,
            percentCallback(percent) {
              state.maskShow = true
              state.maskText = `正在分析中, 请稍等... ${Number((percent * 100).toFixed(2))}%`
              if (percent === 1) {
                state.maskShow = false
              }
            }
          })
          // 置空
          omnidirectionalDrawTool = null
          currentSightlineAnalysis = null
          // 还原场景状态
          _restoreSceneState()
        }
      })
    }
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
    // 停止绘制对象
    if (omnidirectionalDrawTool) {
      omnidirectionalDrawTool.stopDrawing()
      omnidirectionalDrawTool = null
    }
    // 重新初始化当前分析对象、鼠标标志、观察者位置
    currentSightlineAnalysis = null
    isFirstLeftClick = true
    viewPosition = null
    // 清空UI上的观察者位置
    state.observerLocation = null
  }

  /**
   * 创建分析对象
   * @param viewPosition  观察者位置（未抬高的位置，由通视分析内部根据附加高度自行抬高）
   * @returns 分析对象
   */
  function _createAnalysis(viewPosition) {
    // 初始化分析对象
    const sightlineAnalysis = new zondy.cesium.VisiblityAnalysis({ scene: viewer.scene })
    sightlineAnalysis.exHeight = state.additionalHeight
    sightlineAnalysis.width = state.lineWidth
    sightlineAnalysis.visibleColor = Cesium.Color.fromCssColorString(state.visibleColor)
    sightlineAnalysis.unvisibleColor = Cesium.Color.fromCssColorString(state.invisibleColor)
    sightlineAnalysis.fanGridColor = Cesium.Color.fromCssColorString(state.hintLineColor)
    sightlineAnalysis.fanColor = Cesium.Color.fromCssColorString(state.hintSurfaceColor)
    sightlineAnalysis.viewPosition = viewPosition

    return sightlineAnalysis
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    sightlineAnalysisArray.forEach(sightlineAnalysis => {
      sightlineAnalysis.destroy()
    })
    sightlineAnalysisArray = []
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

  return { ...toRefs(state), maskParentDivElement, analysis, omnidirectionalAnalysis, clearState }
}
