import { reactive, toRefs, onUnmounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import { AreaEnum } from './types'
import type { ModelHeightLimitedProps, ModelHeightLimitedEmits } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'
import { Circle, Point } from '@mapgis/webclient-common'
import { message } from 'ant-design-vue'

export const useModelHeightLimited = (
  props: ModelHeightLimitedProps,
  emit: SetupContext<ModelHeightLimitedEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneView, Cesium, zondy, viewer } = useScene()
  const { addPolygon, addCircle, addRectangle, asyncDrawWrapper, removeAllDraw, stopDraw } = useSketchEditor(
    sceneView,
    'cesium'
  )

  // 状态数据
  const state = reactive({
    // 限高高度
    height: props.height,
    // 控高颜色
    limitedColor: props.limitedColor,
    // 控高辅助面颜色
    polygonColor: props.polygonColor,
    // 控高面是否显示
    outline: props.outline,
    // 分析方式（绘制或者输入坐标）
    areaType: AreaEnum.Draw,
    // 输入坐标圆
    circleData: {
      longitude: '',
      latitude: '',
      radius: ''
    }
  })

  // 绘制的坐标数组
  let lnglats = [] as Array<[number, number]>
  // 分析工具
  let heightLimitedAnalysis = null

  const drawTypes = [
    {
      icon: 'mapgis-huizhijuxing',
      type: 'primary',
      tip: '绘制矩形',
      click: _drawRectangle
    },
    {
      icon: 'mapgis-draw-polygon',
      type: 'primary',
      tip: '绘制多边形',
      click: _drawPolygon
    },
    {
      icon: 'mapgis-huizhiyuan1',
      type: 'primary',
      tip: '绘制圆',
      click: _drawCircle
    }
  ]

  watch(() => [state.limitedColor, state.polygonColor, state.outline], _handleHeightAnalysis)

  onUnmounted(() => {
    clear()
  })

  function analysis() {
    switch (state.areaType) {
      case AreaEnum.Draw:
        if (lnglats?.length) {
          _handleHeightAnalysis()
        } else {
          message.warning('请先绘制控高区域')
        }
        break
      case AreaEnum.Input:
        _inputCircle()
        break
    }
  }

  function clear() {
    lnglats = []
    heightLimitedAnalysis?.remove()
    heightLimitedAnalysis = null
  }

  /**
   * 改变高度
   */
  function changeHeight(height: number) {
    if (heightLimitedAnalysis) {
      heightLimitedAnalysis.height = height
    }
  }

  /**
   * 绘制矩形
   */
  async function _drawRectangle() {
    const geometry = await asyncDrawWrapper(addRectangle)
    const { xmin, xmax, ymin, ymax } = geometry
    lnglats = [
      [xmin, ymin],
      [xmin, ymax],
      [xmax, ymax],
      [xmax, ymin]
    ]

    removeAllDraw()
    _handleHeightAnalysis()
    stopDraw()
  }

  /**
   * 绘制多边形
   */
  async function _drawPolygon() {
    const geometry = await asyncDrawWrapper(addPolygon)
    lnglats = geometry.coordinates[0] as Array<[number, number]>

    removeAllDraw()
    _handleHeightAnalysis()
    stopDraw()
  }

  /**
   * 绘制圆
   */
  async function _drawCircle() {
    const circle = await asyncDrawWrapper(addCircle)
    const polygon = circle.toPolygon()
    lnglats = polygon?.coordinates[0]

    removeAllDraw()
    _handleHeightAnalysis()
    stopDraw()
  }

  /**
   * 输入圆坐标
   */
  function _inputCircle() {
    if (!state.circleData.longitude || !state.circleData.latitude) {
      return message.warning('请输入圆心坐标')
    }
    if (!state.circleData.radius) {
      return message.warning('请输入半径')
    }
    const point = new Point({
      coordinates: [state.circleData.longitude, state.circleData.latitude]
    })
    const circle = new Circle({
      center: point,
      radius: state.circleData.radius
    })
    const polygon = circle.toPolygon()
    lnglats = polygon?.coordinates[0]

    removeAllDraw()
    _handleHeightAnalysis()
    stopDraw()
  }

  /**
   * 控高分析函数
   */
  function _handleHeightAnalysis() {
    if (!lnglats?.length) {
      return
    }
    heightLimitedAnalysis?.remove()

    const posArray = lnglats.map(([lon, lat]) => new Cesium.Cartesian3(lon, lat, 0))
    const limitedColor = Cesium.Color.fromCssColorString(state.limitedColor)
    const polygonOpacity = state.outline ? 0.5 : 0
    const polygonColor = Cesium.Color.fromCssColorString(state.polygonColor).withAlpha(polygonOpacity)

    heightLimitedAnalysis = new zondy.cesium.HeightLimited(viewer, {
      height: state.height,
      limitedColor,
      blendTransparency: 0.5,
      posArray,
      polygonColor,
      useOutLine: false
    })
    heightLimitedAnalysis.add()
  }

  return { ...toRefs(state), drawTypes, changeHeight, analysis, clear }
}
