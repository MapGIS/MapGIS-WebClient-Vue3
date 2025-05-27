import { reactive, toRefs, onMounted, onUnmounted, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { BasicMeasureProps, BasicMeasureEmits, MeasureItem } from './types'
import {
  LinearUnits,
  AreaUnits,
  SketchStyle,
  Color,
  SimpleLineSymbol,
  SimpleFillSymbol,
  GeometryEngine
} from '@mapgis/webclient-common'
import { useView, useSketchEditor } from '@mapgis/webclient-vue3-common-hooks'

export const useBasicMeasure = (props: BasicMeasureProps, emit: SetupContext<BasicMeasureEmits>['emit']) => {
  void props
  void emit

  const { view } = useView()

  // 状态数据
  const state = reactive({
    // 当前引擎类型
    engine: props.engine,
    // 测量功能项
    measureItems: props.measureItems,
    // 扩展测量功能项
    extensions: props.extensions,
    // 绘制样式
    style: props.style,
    // 当前激活的测量项id
    activeId: undefined,
    // 单位
    unit: undefined,
    // 单位可选项
    unitOptions: [],
    // 显示设置面板
    showSettingPanel: false,
    // 量算结果
    measureResult: undefined,
    // 字体选项
    textOptions: [
      {
        label: '宋体',
        value: '宋体'
      },
      {
        label: '楷体',
        value: '楷体'
      },
      {
        label: '微软雅黑',
        value: '微软雅黑'
      },
      {
        label: '华文行楷',
        value: '华文行楷'
      },
      {
        label: '黑体',
        value: '黑体'
      },
      {
        label: '新宋体',
        value: '新宋体'
      }
    ],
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

  const defaultStyle = {
    fontFamily: '华文行楷', // 字体名
    fontSize: 14, // 字体大小
    textColor: '#FF0066', // 字体颜色
    lineStyle: 'solid', // 线样式
    lineColor: '#FF0000', // 线颜色
    lineWidth: 2, // 线宽度
    fillColor: '#FFFF0080' // 面填充颜色
  }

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

  let geometry

  const { addPolyline, addPolygon, asyncDrawWrapper, removeAllDraw, stopDraw, setSketchStyle } = useSketchEditor(
    view,
    state.engine,
    { editable: false }
  )

  // 初始化默认的测量功能项
  if (!state.measureItems || state.measureItems.length === 0) {
    state.measureItems = [
      {
        id: 'length',
        label: '长度',
        icon: 'mapgis-ruler',
        unit: LinearUnits.meters,
        unitOptions: [...lengthUnitOptions],
        action: _enableLengthMeasure
      },
      {
        id: 'area',
        label: '面积',
        icon: 'mapgis-area',
        unit: AreaUnits.squareMeters,
        unitOptions: [...areaUnitOptions],
        action: _enableAreaMeasure
      }
    ]
  }

  // 如果存在扩展测量功能项,则将扩展功能项追加到measureItems中
  if (state.extensions && state.extensions.length) {
    state.measureItems.push(...state.extensions)
  }

  // 初始化默认的绘制样式
  if (!state.style || !Object.keys(state.style).length) {
    onResetStyle()
  }

  watch(
    () => state.style,
    () => {
      _setStyle()
    },
    {
      deep: true
    }
  )

  onMounted(() => {
    _setStyle()
  })

  onUnmounted(() => {
    clear()
  })

  /**
   * @description 设置草图编辑样式
   */
  function _setStyle() {
    const sketchStyle = new SketchStyle({
      lineStyle: new SimpleLineSymbol({
        color: new Color.fromColor(state.style.lineColor),
        width: state.style.lineWidth,
        style: state.style.lineStyle
      }),
      fillStyle: new SimpleFillSymbol({
        color: new Color.fromColor(state.style.fillColor),
        outline: new SimpleLineSymbol({
          color: new Color.fromColor(state.style.lineColor),
          width: state.style.lineWidth,
          style: state.style.lineStyle
        })
      })
    })
    setSketchStyle(sketchStyle)
  }

  /**
   * @description 长度量算
   * @param {Boolean} changeUnit 是否由切换量算结果单位触发
   */
  async function _enableLengthMeasure(changeUnit?: boolean) {
    if (!changeUnit) {
      // 获取绘制完成后的坐标
      geometry = await asyncDrawWrapper(addPolyline)
    }
    // 计算平面长度
    const planarLength = GeometryEngine.planarLength(
      // 要计算长度的几何对象
      geometry,
      state.unit
    )
    // 计算地理长度
    const geodesicLength = GeometryEngine.geodesicLength(
      // 要计算长度的几何对象
      geometry,
      state.unit
    )
    const unitLabel = state.unitOptions.find(item => item.value === state.unit).label
    state.measureResult = [
      { label: '平面长度', value: planarLength, unit: unitLabel },
      { label: '地理长度', value: geodesicLength, unit: unitLabel }
    ]
    // 发送测量结果
    emit('measure-result', state.measureResult)
  }

  /**
   * @description 面积量算
   * @param {Boolean} changeUnit 是否由切换量算结果单位触发
   */
  async function _enableAreaMeasure(changeUnit?: boolean) {
    if (!changeUnit) {
      // 获取绘制完成后的坐标
      geometry = await asyncDrawWrapper(addPolygon)
    }

    // 计算平面面积
    const planarArea = GeometryEngine.planarArea(
      // 要计算长度的几何对象
      geometry,
      state.unit
    )
    const unitLabel = state.unitOptions.find(item => item.value === state.unit).label
    const measureResult = [{ label: '平面面积', value: planarArea, unit: unitLabel }]
    // 计算长度单位
    const lengthUnitLabel = unitLabel.split('平方')[1]
    const lengthMeasure = state.measureItems.find(item => item.id == 'length')
    const lengthUnit = lengthMeasure.unitOptions.find(item => item.label == lengthUnitLabel)
    if (lengthUnit) {
      // 计算平面长度(周长)
      const planarLength = GeometryEngine.planarLength(
        // 要计算长度的几何对象
        geometry,
        lengthUnit.value
      )
      measureResult.push({ label: '平面周长', value: planarLength, unit: lengthUnitLabel })
    }

    state.measureResult = measureResult
    // 发送测量结果
    emit('measure-result', state.measureResult)
  }

  /**
   * @description 开启量算
   */
  function enableMeasure(measureItem: MeasureItem) {
    state.activeId = measureItem.id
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
   * @description 清除量算内容
   */
  function clear() {
    state.activeId = ''
    state.unit = undefined
    state.unitOptions = []
    stopDraw()
    removeAllDraw()
    // 清空上次量算结果
    state.measureResult = undefined
  }

  /**
   * @description 重置样式
   */
  function onResetStyle() {
    state.style = { ...defaultStyle }
  }

  /**
   * @description 量算结果单位变化
   */
  function unitChange() {
    // 量算结构单位变化，根据单位重新计算
    if (state.measureResult && state.measureResult.length) {
      const currentMeasureItem = state.measureItems.find(item => item.id === state.activeId)
      if (currentMeasureItem) {
        currentMeasureItem.action(true)
      }
    }
  }

  return {
    ...toRefs(state),
    enableMeasure,
    clear,
    onResetStyle,
    unitChange
  }
}
