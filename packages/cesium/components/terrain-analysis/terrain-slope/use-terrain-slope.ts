import { reactive, toRefs, onUnmounted, watch, onDeactivated, getCurrentInstance } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainSlopeProps, TerrainSlopeEmits } from './types'
import { createMapPopup, EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { message } from '@mapgis/webclient-vue3-ui-utils'
import { Polygon } from '@mapgis/webclient-common'
import type { ClassificationItem } from '../../../../ui/components/data-entry/classification-setting/types'
import TerrainSlopePopup from './terrain-slope-popup.vue'

export const useTerrainSlope = (props: TerrainSlopeProps, emit: SetupContext<TerrainSlopeEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const componentInstance = getCurrentInstance()!
  const { zondy, Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive<{
    mode: Number
    slopeColors: ClassificationItem[]
    gradual: Boolean
    slopeArrowRepeat: Number
  }>({
    mode: props.mode,
    slopeColors: props.slopeColors || [],
    gradual: props.gradual,
    slopeArrowRepeat: props.slopeArrowRepeat
  })

  // 如果外部传入的坡度色表为空，则创建一个默认的坡度色表
  if (!state.slopeColors || state.slopeColors.length === 0) {
    // 初始化默认的坡度色表
    state.slopeColors = [
      { min: 0, max: 15, config: 'rgba(244, 67, 54, 0.5)' },
      { min: 15, max: 30, config: 'rgba(233, 30, 99, 0.5)' },
      { min: 30, max: 45, config: 'rgba(156, 39, 176, 0.5)' },
      { min: 45, max: 60, config: 'rgba(255, 235, 59, 0.5)' },
      { min: 60, max: 75, config: 'rgba(96, 125, 139, 0.5)' },
      { min: 75, max: 90, config: 'rgba(76, 175, 80, 0.5)' }
    ]
  }

  // 当前的坡度坡向分析对象
  let currentSlopeAnalysis = null
  // 坡度坡向分析模式
  const analysisModeValue = {
    '0': 'slope',
    '1': 'aspectArrow',
    '2': 'arrowAspectSlope'
  }
  // 绘制工具
  let drawTool = null
  // 弹窗
  let popup = null

  watch(
    () => state.mode,
    () => {
      if (currentSlopeAnalysis) {
        currentSlopeAnalysis.updateMaterial(analysisModeValue[String(state.mode)])
      }
    }
  )

  watch(
    () => state.slopeColors,
    () => {
      _updateAnalysisParams()
    }
  )

  watch(
    () => state.gradual,
    () => {
      if (currentSlopeAnalysis) {
        currentSlopeAnalysis._gradual = state.gradual
        currentSlopeAnalysis.updateMaterial(analysisModeValue[String(state.mode)])
      }
    }
  )

  watch(
    () => state.slopeArrowRepeat,
    () => {
      if (currentSlopeAnalysis) {
        currentSlopeAnalysis.aspectArrowRepeat = new Cesium.Cartesian2(state.slopeArrowRepeat, state.slopeArrowRepeat)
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
    // 由于坡度坡向分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)
      const cesiumColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      drawTool.setGroundPrimitiveType('BOTH')
      drawTool.startDrawingPolygon({
        color: cesiumColor,
        // 绘制完成回调函数
        callback: results => {
          drawTool.stopDrawing()

          if (currentSlopeAnalysis === null) {
            currentSlopeAnalysis = _createAnalysis()
          }
          const positions = results.positions
          // 需要进行地形是否有法向量的判断, 没有法向量要给用户一个提示
          const terrainProvider = viewer.terrainProvider

          if (terrainProvider instanceof zondy.cesium.MapGISTerrainProvider) {
            const coordinates = [[]]
            positions.forEach(position => {
              const cartographic = Cesium.Cartographic.fromCartesian(position)
              coordinates[0].push([
                Cesium.Math.toDegrees(cartographic.longitude),
                Cesium.Math.toDegrees(cartographic.latitude),
                cartographic.height
              ])
            })

            const polygon = new Polygon({
              coordinates
            })

            const layers = terrainProvider.getLayersByRange(polygon)

            if (!layers?.length) {
              return message.error('此处分析区域没有地形')
            }
          }

          // 判断地形是否含有法向量
          const hasVertexNormals = terrainProvider.hasVertexNormals
          if (!hasVertexNormals) {
            return message.error('坡度坡向分析需要带法线地形')
          }

          currentSlopeAnalysis.changeAnalyseArea(positions)

          // 显示分析结果
          _updateAnalysisParams()

          currentSlopeAnalysis.queryInfo(_querySlope)

          // 置空
          drawTool = null
        }
      })
    }
  }

  function clearState() {
    // 清除坡度坡向分析对象
    _destroyAnalysis()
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
    // 创建分析对象
    const slopeAnalysis = new zondy.cesium.TerrainAnalyse(viewer, {
      gradual: state.gradual
    })

    return slopeAnalysis
  }

  function _updateAnalysisParams() {
    if (currentSlopeAnalysis) {
      // 将坡度色表转换为色值数组和坡度数组
      const colors = []
      const ramp = []
      state.slopeColors.forEach(({ min, config }) => {
        ramp.push((min / 90).toFixed(2))
        colors.push(config)
      })

      // 更新坡度色表
      currentSlopeAnalysis.changeColorTableDis(ramp, 'slope')
      currentSlopeAnalysis.changeColorTable(colors, 'slope')

      // 箭头密度
      currentSlopeAnalysis.aspectArrowRepeat = new Cesium.Cartesian2(state.slopeArrowRepeat, state.slopeArrowRepeat)

      // 半透明
      currentSlopeAnalysis._gradual = state.gradual

      // 更新显示模式
      currentSlopeAnalysis.updateMaterial(analysisModeValue[String(state.mode)])
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentSlopeAnalysis) {
      currentSlopeAnalysis.removeQueryInfo()
      currentSlopeAnalysis.destroy()

      // 重新初始化当前分析对象
      currentSlopeAnalysis = null
    }
  }

  function _querySlope(result) {
    const { cursor_cartographic_location, cursor_slope_angle, cursor_aspect_angle } = result

    const position = {
      longitude: cursor_cartographic_location.longitude,
      latitude: cursor_cartographic_location.latitude,
      height: cursor_cartographic_location.height
    }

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
        content: TerrainSlopePopup,
        props: { slopeAngle: cursor_slope_angle, aspectAngle: cursor_aspect_angle }
      },
      componentInstance
    )
    // 打开
    popup.openPopup()
  }

  return { ...toRefs(state), analysis, clearState }
}
