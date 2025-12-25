import { reactive, toRefs, computed, watch } from 'vue'
import { formatSymbol } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '../use-view'

export const useSymbol = (props, emit) => {
  const { zondy } = useView()
  const { SymbolType } = zondy.enum

  // 状态数据
  const symbolState = reactive({
    symbol: formatSymbol(props.symbol, zondy),
    hasFormWrapper: props.hasFormWrapper,
    renderMode: props.renderMode,
    markerTypes: [
      {
        label: '简单标记',
        value: SymbolType.simpleMarker
      },
      {
        label: '图片标记',
        value: SymbolType.pictureMarker
      }
    ],
    lineTypes: [],
    fillTypes: [
      {
        label: '简单填充',
        value: SymbolType.simpleFill
      },
      {
        label: '图片填充',
        value: SymbolType.pictureFill
      }
    ],
    textTypes: [
      {
        label: '文字',
        value: SymbolType.text
      },
      {
        label: 'MapGIS文本',
        value: SymbolType.mapgisText
      }
    ]
  })

  // 监听symbol的变化
  watch(
    () => props.symbol,
    () => {
      symbolState.symbol = formatSymbol(props.symbol, zondy)
    },
    { deep: true }
  )

  /**
   * 符号样式组件外层组件
   */
  const wrapperComponent = computed(() => (props.hasFormWrapper ? 'mapgis-ui-setting-form' : 'div'))

  /**
   * 是否是标记符号
   */
  const isMarkerSymbol = computed(() => {
    return symbolState.symbol.type === SymbolType.simpleMarker || symbolState.symbol.type === SymbolType.pictureMarker
  })

  /**
   * 是否是简单标记符号
   */
  const isSimpleMarkerSymbol = computed(() => {
    return isMarkerSymbol.value && symbolState.symbol.type === SymbolType.simpleMarker
  })

  /**
   * 是否是图片标记符号
   */
  const isPictureMarkerSymbol = computed(() => {
    return isMarkerSymbol.value && symbolState.symbol.type === SymbolType.pictureMarker
  })

  /**
   * 是否是线符号
   */
  const isLineSymbol = computed(() => {
    return symbolState.symbol.type === SymbolType.simpleLine
  })

  /**
   * 是否是简单线符号
   */
  const isSimpleLineSymbol = computed(() => {
    return isLineSymbol.value && symbolState.symbol.type === SymbolType.simpleLine
  })

  /**
   * 是否是填充符号
   */
  const isFillSymbol = computed(() => {
    return symbolState.symbol.type === SymbolType.simpleFill || symbolState.symbol.type === SymbolType.pictureFill
  })

  /**
   * 是否是简单填充符号
   */
  const isSimpleFillSymbol = computed(() => {
    return isFillSymbol.value && symbolState.symbol.type === SymbolType.simpleFill
  })

  /**
   * 是否是图片填充符号
   */
  const isPictureFillSymbol = computed(() => {
    return isFillSymbol.value && symbolState.symbol.type === SymbolType.pictureFill
  })

  /**
   * 是否是文本符号
   */
  const isTextSymbol = computed(() => {
    return symbolState.symbol.type === SymbolType.text || symbolState.symbol.type === SymbolType.mapgisText
  })

  /**
   * 是否是简单文本符号
   */
  const isSimpleTextSymbol = computed(() => {
    return isTextSymbol.value && symbolState.symbol.type === SymbolType.text
  })

  /**
   * 是否是MapGIS文本符号
   */
  const isMapGISTextSymbol = computed(() => {
    return isTextSymbol.value && symbolState.symbol.type === SymbolType.mapgisText
  })

  /**
   * 更新符号，发送符号变化事件
   */
  function updateSymbol() {
    const symbol = zondy.symbol.Symbol.fromJSON(symbolState.symbol)

    emit('change', { symbol, symbolJSON: symbolState.symbol })
  }

  function updateSymbolType(type) {
    const symbol = zondy.symbol.Symbol.fromJSON({
      ...symbolState.symbol,
      type
    })

    symbolState.symbol = formatSymbol(symbol, zondy)

    updateSymbol()
  }

  return {
    ...toRefs(symbolState),
    wrapperComponent,
    isMarkerSymbol,
    isSimpleMarkerSymbol,
    isPictureMarkerSymbol,
    isLineSymbol,
    isSimpleLineSymbol,
    isFillSymbol,
    isSimpleFillSymbol,
    isPictureFillSymbol,
    isTextSymbol,
    isSimpleTextSymbol,
    isMapGISTextSymbol,
    updateSymbol,
    updateSymbolType
  }
}
