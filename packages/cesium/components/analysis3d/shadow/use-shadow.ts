import { reactive, toRefs, onMounted, onUnmounted, watch, onDeactivated, getCurrentInstance } from 'vue'
import type { SetupContext } from 'vue'
import type { ShadowProps, ShadowEmits } from './types'
import { createMapPopup, EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useScene, useMouseEvent, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import dayjs from 'dayjs'
import ShadowPopup from './shadow-popup.vue'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import weekday from 'dayjs/plugin/weekday'
import localeData from 'dayjs/plugin/localeData'

dayjs.extend(customParseFormat)
dayjs.extend(weekday)
dayjs.extend(localeData)

export const useShadow = (props: ShadowProps, emit: SetupContext<ShadowEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the and 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const componentInstance = getCurrentInstance()!
  const { zondy, Cesium, viewer } = useScene()
  const { onClick, clearAllEvents } = useMouseEvent()
  const { backupSoftShadows, updateSoftShadows, restoreSoftShadows, backupFxaa, updateFxaa, restoreFxaa } =
    useSceneState()

  const dateFormat = 'YYYY-MM-DD'
  const timeFormat = 'HH:mm:ss'

  // 状态数据
  const state = reactive({
    timeFlowSpeed: props.timeFlowSpeed,
    bottomHeight: props.bottomHeight,
    extrudeHeight: props.extrudeHeight,
    spacing: props.spacing,
    pointSize: props.pointSize,
    colorScheme: props.colorScheme,
    date: dayjs(dayjs().format('YYYY-MM-DD'), dateFormat),
    startEndTime: [dayjs('06:00:00', timeFormat), dayjs('18:00:00', timeFormat)]
  })

  // 当前的阴影分析对象
  let currentShadowRateAnalysis = null
  // 绘制工具
  let drawTool = null
  // 弹窗
  let popup = null

  watch(
    () => state.date,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.startEndTime,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.bottomHeight,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.extrudeHeight,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.spacing,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.timeFlowSpeed,
    () => {
      _updateAnalysisParams()
    }
  )

  onMounted(() => {
    currentShadowRateAnalysis = _createAnalysis()
  })

  onUnmounted(() => {
    clearState()
    // 清除天际线分析对象
    _destroyAnalysis()
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)
      const cesiumColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      drawTool.setGroundPrimitiveType('BOTH')
      drawTool.startDrawingPolygon({
        color: cesiumColor,
        // 绘制完成回调函数
        callback: async results => {
          drawTool.stopDrawing()

          const positions = results.positions
          const minHeight = await _getMinHeightByPoints(positions)

          // 存在地形并且地形最低点大于底部高程时，以地形最低点为底部高程
          if (minHeight && (minHeight as number) > state.bottomHeight) {
            state.bottomHeight = minHeight as number
          }

          currentShadowRateAnalysis.pointsArray = positions

          // 更新分析对象参数
          _updateAnalysisParams()

          // 置空
          drawTool = null
        }
      })
    }
  }

  function sunlightEffect() {
    if (currentShadowRateAnalysis) {
      currentShadowRateAnalysis.sunLightEffect()
    }
  }

  function clearState() {
    // 清除所有事件
    clearAllEvents()
    // 还原场景状态
    _restoreSceneState()
    // 清除分析内容
    if (currentShadowRateAnalysis) {
      currentShadowRateAnalysis.clear()
      currentShadowRateAnalysis.pointsArray = []
    }
    // 销毁弹窗
    if (popup) {
      popup.closePopup()
      popup = null
    }
    // 停止绘制对象
    if (drawTool) {
      drawTool.stopDrawing()
      drawTool = null
    }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    const startTimeDate = new Date(`${state.date.format(dateFormat)} ${state.startEndTime[0].format(timeFormat)}`)
    const endTimeDate = new Date(`${state.date.format(dateFormat)} ${state.startEndTime[1].format(timeFormat)}`)

    const shadowRateAnalysis = new zondy.cesium.ShadowRateAnalysis(viewer, {
      startTime: Cesium.JulianDate.fromDate(startTimeDate),
      endTime: Cesium.JulianDate.fromDate(endTimeDate),
      spacing: state.spacing,
      pointSize: state.pointSize,
      minHeight: state.bottomHeight,
      maxHeight: state.bottomHeight + state.extrudeHeight,
      colorScheme: state.colorScheme,
      multiplier: state.timeFlowSpeed
    })

    return shadowRateAnalysis
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentShadowRateAnalysis) {
      currentShadowRateAnalysis.destroy()

      currentShadowRateAnalysis = null
    }
  }

  function _updateAnalysisParams() {
    if (currentShadowRateAnalysis === null) {
      return
    }

    const startTimeDate = new Date(`${state.date.format(dateFormat)} ${state.startEndTime[0].format(timeFormat)}`)
    const endTimeDate = new Date(`${state.date.format(dateFormat)} ${state.startEndTime[1].format(timeFormat)}`)

    currentShadowRateAnalysis.startTime = Cesium.JulianDate.fromDate(startTimeDate)
    currentShadowRateAnalysis.endTime = Cesium.JulianDate.fromDate(endTimeDate)
    currentShadowRateAnalysis.spacing = state.spacing
    currentShadowRateAnalysis.pointSize = state.pointSize
    currentShadowRateAnalysis.minHeight = state.bottomHeight
    currentShadowRateAnalysis.maxHeight = state.bottomHeight + state.extrudeHeight
    currentShadowRateAnalysis.colorScheme = state.colorScheme
    currentShadowRateAnalysis.multiplier = state.timeFlowSpeed

    if (currentShadowRateAnalysis.pointsArray.length !== 0) {
      currentShadowRateAnalysis.shadowRate()

      // 开启阴影率拾取
      onClick(e => {
        const pickedFeature = viewer.scene.pick(e.position)
        if (
          pickedFeature &&
          pickedFeature.primitive &&
          pickedFeature.primitive.id &&
          pickedFeature.primitive.id.timeInSun
        ) {
          const info = pickedFeature.primitive.id
          const timeInSun = Number(info.timeInSun)
          const timeInShadow = Number(info.timeInShadow)
          const shadowRatio = info.shadowRatio

          // 获取点的经纬度坐标
          const cartesian = pickedFeature.primitive.position
          if (cartesian) {
            const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
            const longitude = Cesium.Math.toDegrees(cartographic.longitude)
            const latitude = Cesium.Math.toDegrees(cartographic.latitude)
            const height = cartographic.height

            const position = { longitude, latitude, height }

            // 先关闭之前的
            if (popup) {
              popup.closePopup()
            }

            // 再创建新的
            popup = createMapPopup(
              EngineEnum.Cesium,
              { cesium: { Cesium, viewer } },
              position,
              {
                anchor: 'bottom-center',
                offset: [0, -10],
                content: ShadowPopup,
                props: { timeInSun, timeInShadow, shadowRatio, longitude, latitude, height }
              },
              componentInstance
            )
            // 打开
            popup.openPopup()
          }
        }
      })
    }
  }

  /**
   * 通过采样获取地形最低点，近似结果，精度不高
   */
  function _getMinHeightByPoints(cartesians) {
    const positions = []
    cartesians.forEach(cartesian => {
      positions.push(viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian))
    })
    const terrain = viewer.terrainProvider
    return new Promise(resolve => {
      try {
        if (terrain instanceof Cesium.EllipsoidTerrainProvider) {
          resolve(false)
          return
        }
        const promise = Cesium.sampleTerrainMostDetailed(terrain, positions)
        promise.then(updatedPositions => {
          const resultCartesians = []
          updatedPositions.forEach(position => {
            if (position) {
              resultCartesians.push(position.height)
            }
          })
          const res = Math.min(...resultCartesians)
          resolve(res)
        })
      } catch (error) {
        resolve(error)
      }
    })
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置软阴影状态
    backupSoftShadows()
    // 备份并设置抗锯齿状态
    backupFxaa()

    // 启用软阴影
    updateSoftShadows(true)
    // 启用抗锯齿
    updateFxaa(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原软阴影状态
    restoreSoftShadows()
    // 还原抗锯齿状态
    restoreFxaa()
  }

  return { ...toRefs(state), analysis, sunlightEffect, clearState }
}
