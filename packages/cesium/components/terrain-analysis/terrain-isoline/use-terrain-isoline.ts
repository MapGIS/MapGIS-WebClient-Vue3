import { reactive, toRefs, onUnmounted, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainIsolineProps, TerrainIsolineEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import type { ClassificationItem } from '../../../../ui/components/data-entry/classification-setting/types'

export const useTerrainIsoline = (props: TerrainIsolineProps, emit: SetupContext<TerrainIsolineEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive<{
    mode: Number
    contourInterval: Number
    contourWidth: Number
    contourColor: String
    surfaceAlpha: Number
    heightColors: ClassificationItem[]
  }>({
    mode: props.mode,
    contourInterval: props.contourInterval,
    contourWidth: props.contourWidth,
    contourColor: props.contourColor,
    surfaceAlpha: props.surfaceAlpha,
    heightColors: props.heightColors
  })

  // 如果外部传入的等值面高程色表为空，则创建一个默认的等值面高程色表
  if (!state.heightColors || state.heightColors.length === 0) {
    // 初始化默认的等值面高程色表
    // 下面是一套符合自然规律色色表，低海拔是蓝色、高海拔颜色变成棕色、再到白色
    // state.heightColors = [
    //   { min: -1000, max: 0, config: 'rgba(0, 40, 104, 1.0)' }, // 深海
    //   { min: 0, max: 200, config: 'rgba(70, 130, 180, 1.0)' }, // 浅海
    //   { min: 200, max: 500, config: 'rgba(34, 139, 34, 1.0)' }, // 海岸
    //   { min: 500, max: 1000, config: 'rgba(154, 205, 50, 1.0)' }, // 平原
    //   { min: 1000, max: 2000, config: 'rgba(255, 140, 0, 1.0)' }, // 丘陵
    //   { min: 2000, max: 3000, config: 'rgba(139, 69, 19, 1.0)' }, // 低山
    //   { min: 3000, max: 3200, config: 'rgba(101, 67, 33, 1.0)' }, // 深棕岩
    //   { min: 3200, max: 3400, config: 'rgba(139, 90, 43, 1.0)' }, // 灰岩过渡
    //   { min: 3400, max: 3600, config: 'rgba(160, 160, 160, 1.0)' }, // 冷灰岩
    //   { min: 3600, max: 3800, config: 'rgba(112, 128, 144, 1.0)' }, // 青灰砾石
    //   { min: 3800, max: 4000, config: 'rgba(192, 192, 192, 1.0)' }, // 浅灰冰碛
    //   { min: 4000, max: 4200, config: 'rgba(173, 216, 230, 1.0)' }, // 淡蓝冰川
    //   { min: 4200, max: 4400, config: 'rgba(135, 206, 235, 1.0)' }, // 冰裂隙蓝
    //   { min: 4400, max: 4600, config: 'rgba(245, 245, 245, 1.0)' }, // 雪线灰白
    //   { min: 4600, max: 4800, config: 'rgba(255, 255, 255, 1.0)' }, // 永久积雪白
    //   { min: 4800, max: 5000, config: 'rgba(240, 248, 255, 1.0)' }, // 极地冰蓝
    //   { min: 5000, max: 5500, config: 'rgba(224, 255, 255, 1.0)' }, // 高山雾凇青
    //   { min: 5500, max: 9000, config: 'rgba(221, 221, 238, 1.0)' } // 极寒紫灰
    // ]

    // 为了跟自然颜色区分，所以颜色做了调整
    state.heightColors = [
      { min: -1000, max: 0, config: 'rgba(255, 0, 0, 1.0)' },
      { min: 0, max: 200, config: 'rgba(226, 28, 0, 1.0)' },
      { min: 200, max: 500, config: 'rgba(198, 57, 0, 1.0)' },
      { min: 500, max: 1000, config: 'rgba(169, 85, 0, 1.0)' },
      { min: 1000, max: 2000, config: 'rgba(140, 113, 0, 1.0)' },
      { min: 2000, max: 3000, config: 'rgba(112, 141, 0, 1.0)' },
      { min: 3000, max: 3200, config: 'rgba(83, 169, 0, 1.0)' },
      { min: 3200, max: 3400, config: 'rgba(55, 197, 0, 1.0)' },
      { min: 3400, max: 3600, config: 'rgba(26, 226, 0, 1.0)' },
      { min: 3600, max: 3800, config: 'rgba(0, 255, 0, 1.0)' },
      { min: 3800, max: 4000, config: 'rgba(0, 226, 26, 1.0)' },
      { min: 4000, max: 4200, config: 'rgba(0, 197, 55, 1.0)' },
      { min: 4200, max: 4400, config: 'rgba(0, 169, 83, 1.0)' },
      { min: 4400, max: 4600, config: 'rgba(0, 141, 112, 1.0)' },
      { min: 4600, max: 4800, config: 'rgba(0, 113, 140, 1.0)' },
      { min: 4800, max: 5000, config: 'rgba(0, 85, 169, 1.0)' },
      { min: 5000, max: 5200, config: 'rgba(0, 57, 198, 1.0)' },
      { min: 5200, max: 5500, config: 'rgba(0, 28, 226, 1.0)' },
      { min: 5500, max: 9000, config: 'rgba(0, 0, 255, 1.0)' }
    ]
  }

  // 当前的地形等值线分析对象
  let currentIsolineAnalysis = null
  // 绘制工具
  let drawTool = null

  watch(
    [
      () => state.mode,
      () => state.contourInterval,
      () => state.contourWidth,
      () => state.contourColor,
      () => state.surfaceAlpha,
      () => state.heightColors
    ],
    () => {
      _updateAnalysisParams()
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 由于坡地形等值线分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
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

          if (currentIsolineAnalysis === null) {
            currentIsolineAnalysis = _createAnalysis()
          }
          const positions = results.positions
          currentIsolineAnalysis.changeAnalyseArea(positions)

          // 显示分析结果
          _updateAnalysisParams()

          // 置空
          drawTool = null
        }
      })
    }
  }

  function clearState() {
    // 清除等值线分析对象
    _destroyAnalysis()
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
    const isolineAnalysis = new zondy.cesium.TerrainAnalyse(viewer)

    return isolineAnalysis
  }

  function _updateAnalysisParams() {
    if (currentIsolineAnalysis) {
      // 将等值面高程色表转换为色值数组和高程数组
      const colors = []
      const heights = []
      state.heightColors.forEach(({ min, config }) => {
        heights.push(min)
        colors.push(Cesium.Color.fromCssColorString(config))
      })

      // 更新结果呈现
      currentIsolineAnalysis.updateElevationBandMaterial(
        heights,
        true,
        state.contourWidth,
        state.surfaceAlpha,
        0.0,
        colors
      )

      // 等高线显示
      currentIsolineAnalysis.enableContour = state.mode === 0 || state.mode === 2
      // 等高面显示
      currentIsolineAnalysis.selectedShading = state.mode === 1 || state.mode === 2 ? 'elevationBand' : 'none'

      /// 等高线相关参数
      currentIsolineAnalysis.changeContours(
        state.contourInterval,
        state.contourWidth,
        Cesium.Color.fromCssColorString(state.contourColor)
      )
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentIsolineAnalysis) {
      currentIsolineAnalysis.destroy()

      // 重新初始化当前分析对象
      currentIsolineAnalysis = null
    }
  }

  return { ...toRefs(state), analysis, clearState }
}
