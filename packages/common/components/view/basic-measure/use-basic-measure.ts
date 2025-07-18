import { reactive, toRefs, onMounted, onUnmounted, watch, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import { defaultMeasureStyle } from './types'
import type { BasicMeasureProps, BasicMeasureEmits, MeasureItem } from './types'
import {
  LinearUnits,
  AreaUnits,
  SketchStyle,
  Color,
  SimpleLineSymbol,
  SimpleFillSymbol,
  GeometryEngine,
  ElevationMode
} from '@mapgis/webclient-common'
import { useView, useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'

export const useBasicMeasure = (props: BasicMeasureProps, emit: SetupContext<BasicMeasureEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()
  const { addPolyline, addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw, setSketchStyle } = useSketchEditor(
    viewState.view,
    viewState.engine,
    { editable: false, elevationMode: ElevationMode.absoluteHeight }
  )

  // 状态数据
  const state = reactive({
    // 测量功能项
    measureItems: props.measureItems,
    // 绘制样式
    measureStyle: props.measureStyle,
    // 是否连续绘制
    continueDrawing: props.continueDrawing,
    // 当前激活的测量项id
    activeId: undefined,
    // 当前激活的测量项
    activeItem: null,
    // 单位
    unit: undefined,
    // 单位可选项
    unitOptions: [],
    // 显示设置面板
    showSettingPanel: false,
    // 量算结果
    measureResult: undefined,
    // 线样式选项
    lineOptions: [
      {
        label: '实线',
        value: 'solid'
      },
      {
        label: '虚线',
        value: 'dash'
      }
    ]
  })

  let geometry

  // 前一个绘制要素的id
  let preFeatureId

  const lengthUnitOptions = [
    { label: '米', value: 'meters' },
    { label: '千米', value: 'kilometers' },
    { label: '英尺', value: 'feet' },
    { label: '英里', value: 'miles' },
    { label: '码', value: 'yards' }
  ]

  const areaUnitOptions = [
    { label: '平方米', value: 'square-meters' },
    { label: '平方千米', value: 'square-kilometers' },
    { label: '平方英尺', value: 'square-feet' },
    { label: '平方英里', value: 'square-miles' },
    { label: '平方码', value: 'square-yards' }
  ]

  const defaultStyle = {
    ...defaultMeasureStyle
  }

  const defaultMeasureItems = [
    {
      id: 'length',
      label: '长度',
      icon: 'mapgis-ruler',
      unit: LinearUnits.meters,
      unitOptions: [...lengthUnitOptions],
      action: _lengthMeasure
    },
    {
      id: 'area',
      label: '面积',
      icon: 'mapgis-area',
      unit: AreaUnits.squareMeters,
      unitOptions: [...areaUnitOptions],
      action: _areaMeasure
    }
  ]

  // 初始化默认的测量功能项
  if (!state.measureItems || state.measureItems.length === 0) {
    state.measureItems = [...defaultMeasureItems]
  } else {
    // 如果存在传入的内置ID，则完整填充默认的测量功能项
    state.measureItems = state.measureItems.map(item => {
      const defaultItem = defaultMeasureItems.find(defaultItem => defaultItem.id === item.id)
      return defaultItem ? { ...defaultItem, ...item } : item
    })
  }

  // 初始化默认的绘制样式
  if (!state.measureStyle || !Object.keys(state.measureStyle).length) {
    state.measureStyle = { ...defaultStyle }
  }

  watch(
    () => state.measureStyle,
    () => {
      _updateMeasureStyle()
      emit('styleChange', state.measureStyle)
    },
    {
      deep: true
    }
  )

  onMounted(() => {
    _updateMeasureStyle()
  })

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * @description 开启量算
   */
  function handleMeasureClick(measureItem: MeasureItem) {
    clearState()
    state.activeId = measureItem.id
    state.activeItem = measureItem
    emit('itemChange', state.activeId, measureItem)
    // 如果量算单位选项有变化，则重置量算单位
    if (JSON.stringify(state.unitOptions) !== JSON.stringify(measureItem.unitOptions)) {
      state.unitOptions = [...measureItem.unitOptions]
      state.unit = measureItem.unit
    }
    // 移除绘制内容
    removeAllDraw()
    // 清空上次量算结果
    state.measureResult = undefined
    measureItem.action()
  }

  /**
   * @description 量算结果单位变化
   */
  function handleUnitChange(unit, option) {
    emit('unitChange', unit, option)

    // 量算结果单位变化，根据单位重新计算
    if (state.measureResult && state.measureResult.length && state.activeItem) {
      state.activeItem.action(true)
    }
  }

  /**
   * 更新激活的量算功能项
   *
   * @param itemId 激活的量算功能项id
   */
  function updateActiveMeasureItem(itemId) {
    state.activeId = itemId
  }

  /**
   * @description 清除量算内容
   */
  function clearState() {
    state.activeId = ''
    state.activeItem = null
    state.unit = undefined
    state.unitOptions = []
    stopDraw()
    removeAllDraw()
    // 清空上次量算结果
    state.measureResult = undefined
    emit('clear')
  }

  /**
   * @description 设置量算样式
   */
  function _updateMeasureStyle() {
    const sketchStyle = new SketchStyle({
      lineStyle: new SimpleLineSymbol({
        color: new Color.fromColor(state.measureStyle.lineColor),
        width: state.measureStyle.lineWidth,
        style: state.measureStyle.lineStyle
      }),
      fillStyle: new SimpleFillSymbol({
        color: new Color.fromColor(state.measureStyle.fillColor),
        outline: new SimpleLineSymbol({
          color: new Color.fromColor(state.measureStyle.lineColor),
          width: state.measureStyle.lineWidth,
          style: state.measureStyle.lineStyle
        })
      })
    })

    setSketchStyle(sketchStyle)
  }

  /**
   * @description 绘制第一个点的时候触发
   * @param graphicsLayer
   * @param _event
   */
  function _handleFirstPoint(graphicsLayer, _event) {
    if (state.continueDrawing && preFeatureId) {
      // 开启连续绘制，先移除之前绘制的内容,这里一定会在新的geometry返回前先执行
      const preFeature = graphicsLayer.findGraphicById(preFeatureId)
      if (preFeature) {
        graphicsLayer.remove(preFeature)
      }
    }
  }

  /**
   * @description 长度量算
   * @param {Boolean} disableDrawWrapper 是否禁用绘制函数，由切换量算结果单位触发，或者由连续绘制触发，则需要禁用绘制函数
   */
  async function _lengthMeasure(disableDrawWrapper?: boolean) {
    if (!disableDrawWrapper) {
      // 获取绘制完成后的坐标
      geometry = await asyncDrawWrapper(addPolyline)
      preFeatureId = geometry.id
    }

    // 修改说明: 判断测量区域是不是地理坐标系，如果是则图面长度用度作为量算单位
    const isGeographic = geometry.spatialReference?.isGeographic

    // 计算平面长度
    const planarLength = GeometryEngine.planarLength(
      // 要计算长度的几何对象
      geometry,
      ...(isGeographic ? [] : [state.unit])
    )
    // 计算地理长度
    const geodesicLength = GeometryEngine.geodesicLength(
      // 要计算长度的几何对象
      geometry,
      state.unit
    )
    const unitLabel = state.unitOptions.find(item => item.value === state.unit).label

    state.measureResult = [
      { label: '图面长度', value: planarLength, unit: isGeographic ? '度' : unitLabel },
      { label: '实地长度', value: geodesicLength, unit: unitLabel }
    ]

    // 连续绘制
    if (state.continueDrawing) {
      geometry = await asyncDrawWrapper(addPolyline, _handleFirstPoint)
      preFeatureId = geometry.id
      // 再次开启量算
      _lengthMeasure(true)
    } else {
      state.activeId = ''
    }
  }

  /**
   * @description 面积量算
   * @param {Boolean} disableDrawWrapper 是否禁用绘制函数，由切换量算结果单位触发，或者由连续绘制触发，则需要禁用绘制函数
   */
  async function _areaMeasure(disableDrawWrapper?: boolean) {
    if (!disableDrawWrapper) {
      // 获取绘制完成后的坐标
      geometry = await asyncDrawWrapper(addPolygon)
      preFeatureId = geometry.id
    }

    // 修改说明: 判断测量区域是不是地理坐标系，如果是则平面面积用平方度作为量算单位
    const isGeographic = geometry.spatialReference?.isGeographic

    // 计算平面面积
    const planarArea = GeometryEngine.planarArea(
      // 要计算长度的几何对象
      geometry,
      ...(isGeographic ? [] : [state.unit])
    )

    // 计算地理面积
    const geodesicArea = GeometryEngine.geodesicArea(geometry, state.unit)
    const unitLabel = state.unitOptions.find(item => item.value === state.unit).label
    // 修改说明：新增实地面积和实地周长的量算
    const measureResult = [
      { label: '图面面积', value: planarArea, unit: isGeographic ? '平方度' : unitLabel },
      { label: '实地面积', value: geodesicArea, unit: unitLabel }
    ]
    // 计算长度单位
    const lengthUnitLabel = unitLabel.split('平方')[1]
    const lengthMeasure = state.measureItems.find(item => item.id == 'length')
    const lengthUnit = lengthMeasure.unitOptions.find(item => item.label == lengthUnitLabel)

    if (lengthUnit) {
      // 计算平面长度(周长)
      const planarLength = GeometryEngine.planarLength(
        // 要计算长度的几何对象
        geometry,
        ...(isGeographic ? [] : [lengthUnit.value])
      )

      // 计算实地长度(周长)
      const geodesicLength = GeometryEngine.geodesicLength(geometry, lengthUnit.value)
      measureResult.push({ label: '图面周长', value: planarLength, unit: isGeographic ? '度' : lengthUnitLabel })
      measureResult.push({ label: '实地周长', value: geodesicLength, unit: lengthUnitLabel })
    }

    state.measureResult = measureResult

    // 连续绘制
    if (state.continueDrawing) {
      geometry = await asyncDrawWrapper(addPolygon, _handleFirstPoint)
      preFeatureId = geometry.id
      // 再次开启量算
      _areaMeasure(true)
    } else {
      state.activeId = ''
    }
  }

  return {
    ...toRefs(state),
    handleMeasureClick,
    handleUnitChange,
    updateActiveMeasureItem,
    clearState
  }
}
