import { reactive, toRefs, onUnmounted, computed, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { TerrainEarthworkProps, TerrainEarthworkEmits } from './types'
import { useScene, useSceneState } from '@mapgis/webclient-vue3-cesium-hooks'

export const useTerrainEarthwork = (
  props: TerrainEarthworkProps,
  emit: SetupContext<TerrainEarthworkEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()

  const { backupDepthTest, updateDepthTest, restoreDepthTest } = useSceneState()

  // 状态数据
  const state = reactive({
    dataType: props.dataType,
    xPaneNum: props.xPaneNum,
    yPaneNum: props.yPaneNum,
    height: props.height,
    cutColor: props.cutColor,
    fillColor: props.fillColor,
    // 分析结果
    heightRange: '',
    surfaceArea: '',
    cutVolume: '',
    fillVolume: '',
    // 绘制区域
    drawPolygonPositions: null
  })

  // 当前的填挖方分析对象
  let currentEarthworkAnalysis = null
  // 绘制工具
  let drawTool = null
  // 填方绘制结果
  let fillEntity = null
  // 挖方绘制结果
  let cutPrimitive = null

  const refreshEnabled = computed(() => {
    return state.drawPolygonPositions != null
  })

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  function analysis() {
    // 由于填挖方分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    // 备份和更新场景状态
    _backupAndUpdateSceneState()

    if (drawTool == null) {
      drawTool = new zondy.cesium.DrawElement(viewer)
      const cesiumColor = Cesium.Color.fromCssColorString('#FF0000').withAlpha(0.3)
      drawTool.setGroundPrimitiveType('BOTH')
      drawTool.startDrawingPolygon({
        color: cesiumColor,
        // 绘制完成回调函数
        callback: results => {
          drawTool.stopDrawing()

          const positions = results.positions
          // 保存绘制区域
          state.drawPolygonPositions = [...positions]

          // 创建分析对象
          if (currentEarthworkAnalysis === null) {
            currentEarthworkAnalysis = _createAnalysis()
          }
          // 更新分析参数并执行
          _updateAnalysisParams()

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
  }

  function refresh() {
    // 清除之前的分析结果
    _clearAnalysis(true)
    // 创建分析对象
    if (currentEarthworkAnalysis === null) {
      currentEarthworkAnalysis = _createAnalysis()
    }
    // 更新分析参数并执行
    _updateAnalysisParams()
  }

  function _clearAnalysis(retainPositions = false) {
    // 清除填挖方分析对象
    _destroyAnalysis()
    if (!retainPositions) {
      // 重置绘制区域
      state.drawPolygonPositions = null
    }
    // 清空分析结果
    state.heightRange = ''
    state.surfaceArea = ''
    state.cutVolume = ''
    state.fillVolume = ''

    // 清空结果绘制对象
    if (fillEntity) {
      viewer.entities.remove(fillEntity)
      fillEntity = null
    }

    if (cutPrimitive) {
      viewer.scene.primitives.remove(cutPrimitive)
      cutPrimitive = null
    }
  }

  function _earthworkCallback({ minHeight, maxHeight, surfaceArea, cutVolume, fillVolume }) {
    state.heightRange = `${minHeight.toFixed(2)}~${maxHeight.toFixed(2)}`
    state.surfaceArea = surfaceArea
    state.cutVolume = cutVolume
    state.fillVolume = fillVolume

    // 当平整高度大于最小采样高度时，才绘制填方结果
    if (state.height > minHeight) {
      fillEntity = new Cesium.Entity({
        polygon: {
          hierarchy: {
            positions: state.drawPolygonPositions
          },
          // 高度
          height: state.height,
          // 开始填方的高度(由于采样精度不够，因此这里给出经验值 minHeight=minHeight-500)
          extrudedHeight: minHeight - 500,
          // 颜色
          material: Cesium.Color.fromCssColorString(state.fillColor)
        }
      })

      viewer.entities.add(fillEntity)
    }
    // 绘制挖方结果
    const polygonGeometry = new Cesium.PolygonGeometry({
      polygonHierarchy: new Cesium.PolygonHierarchy(state.drawPolygonPositions)
    })
    const polygonInstance = new Cesium.GeometryInstance({
      // 几何实例
      geometry: polygonGeometry,
      id: 'polygon',
      attributes: {
        //颜色
        color: new Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.fromCssColorString(state.cutColor))
      }
    })
    cutPrimitive = new Cesium.GroundPrimitive({
      geometryInstances: polygonInstance
    })

    viewer.scene.primitives.add(cutPrimitive)
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    // 创建分析对象
    const earthworkAnalysis = new zondy.cesium.CutFillAnalysis(viewer, {
      // 数据类型, 0.0：地形，1.0：模型，2.0：场景
      dataType: props.dataType,
      // 分析结果回调函数
      callBack: _earthworkCallback
    })

    return earthworkAnalysis
  }

  function _updateAnalysisParams() {
    if (currentEarthworkAnalysis) {
      // x坐标方向采样点的个数
      currentEarthworkAnalysis.xPaneNum = state.xPaneNum
      // y坐标方向采样点的个数
      currentEarthworkAnalysis.yPaneNum = state.yPaneNum
      // 平整高程
      currentEarthworkAnalysis.height = state.height
      // 点坐标
      currentEarthworkAnalysis._pointsPolygon = state.drawPolygonPositions

      // 如果不是模型采样，则添加要采样的地形
      if (state.dataType !== 1.0) {
        currentEarthworkAnalysis.terrainProvider = viewer.terrainProvider
      }

      // 获取最大最小经纬度的值
      const minMax = currentEarthworkAnalysis.getMinAndMaxCartesian()
      // 开始计算
      currentEarthworkAnalysis.start(minMax)
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    // 重新初始化当前分析对象
    currentEarthworkAnalysis = null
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

  return { ...toRefs(state), refreshEnabled, analysis, clearState, refresh }
}
