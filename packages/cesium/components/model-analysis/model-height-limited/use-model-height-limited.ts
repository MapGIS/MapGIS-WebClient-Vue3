import { reactive, shallowReactive, toRefs, onUnmounted, computed, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import { HeightLimitedAreaEnum } from './types'
import type { ModelHeightLimitedProps, ModelHeightLimitedEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'
import { Circle, Point } from '@mapgis/webclient-common'

export const useModelHeightLimited = (
  props: ModelHeightLimitedProps,
  emit: SetupContext<ModelHeightLimitedEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, Cesium, zondy, viewer } = useScene()
  const viewState = shallowReactive({
    view: sceneViewCesium,
    engine: 'cesium'
  })
  const { addPolygon, addCircle, addRectangle, asyncDrawWrapper, removeAllDraw, stopDraw } = useSketchEditor(viewState)

  // 状态数据
  const state = reactive({
    // 限高高度
    height: props.height,
    // 限高颜色
    limitedColor: props.limitedColor,
    // 限高辅助面颜色
    polygonColor: props.polygonColor,
    // 限高辅助面是否显示
    polygonVisible: props.polygonVisible,
    // 分析方式（绘制或者输入坐标）
    areaType: HeightLimitedAreaEnum.Draw,
    // 激活的绘制工具
    activeDrawTool: null,
    // 输入坐标圆
    circleData: {
      longitude: '',
      latitude: '',
      radius: ''
    }
  })

  // 当前的模型限高分析对象
  let currentHeightLimitedAnalysis = null
  // 限高区域坐标数组
  let positions = [] as Array<[number, number]>

  // 绘制类型
  const drawTypes = [
    {
      icon: 'mapgis-huizhijuxing',
      label: '绘制矩形',
      type: 'rectangle'
    },
    {
      icon: 'mapgis-draw-polygon',
      label: '绘制多边形',
      type: 'polygon'
    },
    {
      icon: 'mapgis-huizhiyuan1',
      label: '绘制圆',
      type: 'circle'
    }
  ]

  // 初始激活的绘制工具
  state.activeDrawTool = drawTypes[0]

  /**
   * 分析按钮是否可用
   */
  const isAnalysisEnabled = computed(() => {
    switch (state.areaType) {
      case HeightLimitedAreaEnum.Draw:
        if (state.activeDrawTool) {
          return true
        }
        break
      case HeightLimitedAreaEnum.Input:
        if (state.circleData.longitude && state.circleData.latitude && state.circleData.radius) {
          return true
        }
        break
    }

    return false
  })

  watch(() => [state.limitedColor, state.polygonColor, state.polygonVisible], _updateAnalysisParams)

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  async function analysis() {
    // 由于限高分析对象是一次性的，所以当再一次启动分析的时候，需要先清除之前的
    clearState()

    if (state.areaType === HeightLimitedAreaEnum.Draw) {
      switch (state.activeDrawTool.type) {
        case 'rectangle':
          const rectangle = await asyncDrawWrapper(addRectangle)
          const { xmin, xmax, ymin, ymax } = rectangle
          positions = [
            [xmin, ymin],
            [xmin, ymax],
            [xmax, ymax],
            [xmax, ymin]
          ]
          break
        case 'polygon':
          const polygon = await asyncDrawWrapper(addPolygon)
          positions = polygon.coordinates[0] as Array<[number, number]>
          break
        case 'circle':
          const circle = await asyncDrawWrapper(addCircle)
          positions = circle.toPolygon()?.coordinates[0]
          break
      }

      removeAllDraw()
    } else if (state.areaType === HeightLimitedAreaEnum.Input) {
      const point = new Point({
        coordinates: [state.circleData.longitude, state.circleData.latitude]
      })
      const circle = new Circle({
        center: point,
        radius: state.circleData.radius
      })
      positions = circle.toPolygon()?.coordinates[0]
    }

    // 创建分析对象
    currentHeightLimitedAnalysis = _createAnalysis()

    // 执行限高分析
    if (currentHeightLimitedAnalysis) {
      currentHeightLimitedAnalysis.add()
    }
  }

  function clearState() {
    // 清除限高分析对象
    _destroyAnalysis()
    // 停止绘制
    stopDraw()
    // 重置限高区域坐标数组
    positions = []
  }

  /**
   * 高度变化
   */
  function handleHeightChange(height: number) {
    if (currentHeightLimitedAnalysis) {
      currentHeightLimitedAnalysis.height = height
    }
  }

  /**
   * 绘制工具点击
   *
   * @param tool 绘制工具
   */
  function handleDrawToolClick(tool) {
    state.activeDrawTool = tool
  }

  /**
   * 创建分析对象
   *
   * @returns 分析对象
   */
  function _createAnalysis() {
    if (!positions?.length) {
      return
    }

    const posArray = positions.map(([lon, lat]) => new Cesium.Cartesian3(lon, lat, 0))
    const limitedColor = Cesium.Color.fromCssColorString(state.limitedColor)
    const polygonColor = state.polygonVisible
      ? Cesium.Color.fromCssColorString(state.polygonColor)
      : Cesium.Color.fromCssColorString(state.polygonColor).withAlpha(0)

    // 初始化限高分析对象
    const heightLimitedAnalysis = new zondy.cesium.HeightLimited(viewer, {
      height: state.height,
      limitedColor,
      blendTransparency: 1.0,
      posArray,
      polygonColor,
      useOutLine: false
    })

    return heightLimitedAnalysis
  }

  /**
   *  分析参数变化后更新分析结果
   */
  function _updateAnalysisParams() {
    // 由于限高分析对象的部分参数无法即时响应（除了高度），所有只能先销毁再创建再执行，前提时要求存在限高区域
    if (positions) {
      // 清除限高分析对象
      _destroyAnalysis()

      // 创建分析对象
      currentHeightLimitedAnalysis = _createAnalysis()

      // 执行限高分析
      if (currentHeightLimitedAnalysis) {
        currentHeightLimitedAnalysis.add()
      }
    }
  }

  /**
   * 销毁分析对象
   */
  function _destroyAnalysis() {
    if (currentHeightLimitedAnalysis) {
      // 移除限高分析
      currentHeightLimitedAnalysis.remove()
      currentHeightLimitedAnalysis = null
    }
  }

  return {
    ...toRefs(state),
    drawTypes,
    isAnalysisEnabled,
    handleDrawToolClick,
    handleHeightChange,
    analysis,
    clearState
  }
}
