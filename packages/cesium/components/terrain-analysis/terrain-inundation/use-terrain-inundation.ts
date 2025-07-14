import { reactive, toRefs, onUnmounted, computed, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainInundationProps, TerrainInundationEmits } from './types'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'
import tinycolor from 'tinycolor2'

export const useTerrainInundation = (
  props: TerrainInundationProps,
  emit: SetupContext<TerrainInundationEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()

  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()

  // 状态数据
  const state = reactive({
    minHeight: props.minHeight,
    maxHeight: props.maxHeight,
    floodSpeed: props.floodSpeed,
    waterColor: props.waterColor,
    sunShiny: props.sunShiny,
    flowSpeed: props.flowSpeed,
    rippleSize: props.rippleSize,
    polygonVisible: props.polygonVisible,
    // 绘制区域
    drawPolygonPositions: null,
    // 进度信息
    progressVisible: false,
    currentHeight: props.minHeight,
    heightMarks: {},
    isPaused: false
  })

  // 当前的淹没分析对象
  let currentInundataionAnalysis = null
  // 当前水面反射对象
  let currentWaterReflection = null
  // 绘制工具
  let drawTool = null
  // 绘制结果
  let drawPrimitive = null
  // 绘制颜色
  let drawColor = null
  // 淹没进度定时器
  let timer = null

  const refreshEnabled = computed(() => {
    return state.drawPolygonPositions != null
  })

  watch(
    () => state.polygonVisible,
    () => {
      _updateDrawPolygonPrimitive()
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 由于淹没分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)
      drawColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      drawTool.setGroundPrimitiveType('BOTH')
      drawTool.startDrawingPolygon({
        color: drawColor,
        // 绘制完成回调函数
        callback: results => {
          drawTool.stopDrawing()

          const positions = results.positions
          // 保存绘制区域
          state.drawPolygonPositions = [...positions]

          // 创建分析对象
          if (currentInundataionAnalysis === null) {
            currentInundataionAnalysis = _createAnalysis()
          }
          // 更新分析参数并执行
          _updateAnalysisParams()

          // 更新绘制区域绘制对象
          _updateDrawPolygonPrimitive()

          // 显示进度信息
          state.progressVisible = true

          // 置空
          drawTool = null
        }
      })
    }
  }

  function clearState() {
    // 还原场景状态
    _restoreSceneState()
    _clearAnalysis()
    // 停止绘制对象
    if (drawTool) {
      drawTool.stopDrawing()
      drawTool = null
    }
    // 隐藏进度信息
    state.progressVisible = false
  }

  function refresh() {
    // 清除之前的分析结果
    _clearAnalysis(true)
    // 创建分析对象
    if (currentInundataionAnalysis === null) {
      currentInundataionAnalysis = _createAnalysis()
    }
    // 更新分析参数并执行
    _updateAnalysisParams()
  }

  function _clearAnalysis(retainPositions = false) {
    // 清除淹没分析对象
    _destroyAnalysis()
    if (!retainPositions) {
      // 重置绘制区域
      state.drawPolygonPositions = null

      // 清空结果绘制对象
      if (drawPrimitive) {
        viewer.scene.primitives.remove(drawPrimitive)
        drawPrimitive = null
      }
    }

    // 重置暂停标志为false
    state.isPaused = false
    state.currentHeight = state.minHeight
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function _updateDrawPolygonPrimitive() {
    if (state.drawPolygonPositions) {
      if (state.polygonVisible) {
        drawPrimitive = new zondy.cesium.DrawElement.PolygonPrimitive({
          positions: state.drawPolygonPositions,
          // 线宽2像素
          width: 2,
          material: Cesium.Material.fromType('Color', {
            color: drawColor
          })
        })
        viewer.scene.primitives.add(drawPrimitive)
      } else {
        viewer.scene.primitives.remove(drawPrimitive)
        drawPrimitive = null
      }
    }
  }
  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    const positions = []
    for (const position of state.drawPolygonPositions) {
      positions.push(Cesium.Cartographic.fromCartesian(position))
    }

    // 创建水面倒影对象
    currentWaterReflection = new zondy.cesium.WaterReflection({
      viewer,
      positions,
      waterColor: Cesium.Color.fromCssColorString(state.waterColor),
      waterAlpha: tinycolor(state.waterColor).getAlpha(),
      // 水面反射的扭曲尺度
      distortionScale: 2.0,
      // 反射光线的强度
      sunShiny: state.sunShiny,
      // 水流的速度
      flowSpeed: state.flowSpeed,
      // 水面的波纹大小
      rippleSize: state.rippleSize
    })

    // 创建分析对象
    const inundationAnalysis = new zondy.cesium.FloodAnalysisReflection({
      viewer,
      water: currentWaterReflection,
      minHeight: state.minHeight,
      maxHeight: state.maxHeight,
      floodSpeed: state.floodSpeed,
      closeBorder: true
    })

    return inundationAnalysis
  }

  function _updateAnalysisParams() {
    if (currentInundataionAnalysis) {
      currentInundataionAnalysis.start()
      // 监听进度
      _monitorProgress()

      // 更新进度信息
      state.heightMarks = {
        [state.minHeight]: {
          style: {
            transform: 'translateX(0%)'
          },
          label: `${state.minHeight}米`
        },
        [state.maxHeight]: {
          style: {
            transform: 'translateX(-100%)'
          },
          label: `${state.maxHeight}米`
        }
      }
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentInundataionAnalysis) {
      currentInundataionAnalysis.destroy()
      currentInundataionAnalysis.destroyWaterCloseBorder()
    }
    if (currentWaterReflection) {
      currentWaterReflection.destroy()
    }

    // 重新初始化当前分析对象
    currentInundataionAnalysis = null
    currentWaterReflection = null
  }

  function _monitorProgress() {
    timer = setInterval(() => {
      state.currentHeight = currentInundataionAnalysis.currentWaterHeight
      if (state.currentHeight >= state.maxHeight) {
        state.isPaused = true
        clearInterval(timer)
        timer = null
      }
    }, 1000)
  }

  function continueStartOrPause() {
    if (currentInundataionAnalysis) {
      if (state.isPaused) {
        currentInundataionAnalysis.start()
        // 监听进度
        _monitorProgress()
      } else {
        currentInundataionAnalysis.pause()
      }
      state.isPaused = !state.isPaused
    }
  }

  /**
   * 备份和更新场景状态
   */
  function _backupAndUpdateSceneState() {
    // 备份并设置深度检测状态
    backupDepthTest()

    // 启用深度检测
    updateDepthTest(true)
  }

  /**
   * 还原场景状态
   */
  function _restoreSceneState() {
    // 还原深度检测状态
    restoreDepthTest()
  }

  return { ...toRefs(state), refreshEnabled, analysis, clearState, refresh, continueStartOrPause }
}
