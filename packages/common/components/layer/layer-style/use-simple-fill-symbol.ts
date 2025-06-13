import { reactive, toRefs, onBeforeMount, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { SimpleFillSymbolProps, SimpleFillSymbolEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { formatSymbol, getLineStyles } from '@mapgis/webclient-vue3-common-utils'
import dashDotLine from './images/dash-dot-line.png'
import dashLine from './images/dash-line.png'
import dotLine from './images/dot-line.png'
import longDashDotDotLine from './images/long-dash-dot-dot-line.png'
import longDashDotLine from './images/long-dash-dot-line.png'
import longDashLine from './images/long-dash-line.png'
import shortDashDotDotLine from './images/short-dash-dot-dot-line.png'
import shortDashDotLine from './images/short-dash-dot-line.png'
import shortDashLine from './images/short-dash-line.png'
import shortDotLine from './images/short-dot-line.png'
import solidLine from './images/solid-line.png'

export const useSimpleFillSymbol = (
  props: SimpleFillSymbolProps,
  emit: SetupContext<SimpleFillSymbolEmits>['emit']
) => {
  const { zondy } = useView()
  void props
  void emit

  /**
   * 初始化方法
   */
  const _init = () => {
    state.symbol = formatSymbol(props.symbol, zondy)
    state.lineStyles = getLineStyles()
  }

  /**
   * 符号样式改变事件
   * @param {Object} payload = 事件对象
   * @param {String} [payload.symbolStyle] 符号样式
   * @param {String} [payload.stylePictureUrl] 符号样式对应的图片
   * @param {Boolean} [payload.isChangeSymbol] 是否更新符号
   */
  const _styleChanged = (payload: { symbolStyle?: string; stylePictureUrl?: string; isChangeSymbol?: boolean }) => {
    const { symbolStyle, stylePictureUrl, isChangeSymbol } = payload
    state.stylePictureUrl = stylePictureUrl
    if (symbolStyle === 'solid') {
      state.symbolStyleName = '纯色样式'
    } else {
      state.symbolStyleName = '矢量样式'
    }
    state.symbol.style = symbolStyle
    if (isChangeSymbol) {
      changeSymbol()
    }
  }

  /**
   * 打开符号样式选择面板
   */
  const showStylePanel = () => {
    state.showStyle = true
  }

  /**
   * 关闭符号样式选择面板
   */
  const closedSymbolStyle = () => {
    state.showStyle = false
  }

  /**
   * 更新符号
   */
  const changeSymbol = () => {
    const symbol = new zondy.symbol.SimpleFillSymbol(state.symbol)
    // 发送符号改变事件
    emit('symbolChanged', { symbol: symbol })
  }

  /**
   * 清空填充颜色，设置为白色，并更新符号
   */
  const clearColor = () => {
    state.usedColors = ['rgb(255, 255, 255)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)']
    state.symbol.color = 'rgb(255, 255, 255)'
    changeSymbol()
  }

  /**
   * 清空外边线颜色，设置为白色，并更新符号
   */
  const clearOutlineColor = () => {
    state.usedLineColors = ['rgb(255, 255, 255)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)']
    state.symbol.outline.color = 'rgb(255, 255, 255)'
    changeSymbol()
  }

  /**
   * 改变填充颜色，并更新符号
   */
  const changeColor = () => {
    state.usedColors.shift()
    state.usedColors.push(state.symbol.color)
    changeSymbol()
  }

  /**
   * 改变外边线颜色，并更新符号
   */
  const changeOutlineColor = () => {
    state.usedLineColors.shift()
    state.usedLineColors.push(state.symbol.outline.color)
    changeSymbol()
  }

  /**
   * 选择历史颜色，并更新符号
   * @param {String} color Color-Picker组件返回的颜色字符串
   */
  const useHistoryColor = (color: string) => {
    state.symbol.color = color
    changeSymbol()
  }

  /**
   * 选择轮廓的历史颜色，并更新符号
   * @param {String} color Color-Picker组件返回的颜色字符串
   */
  const useOutlineHistoryColor = (color: string) => {
    state.symbol.outline.color = color
    changeSymbol()
  }

  // 发送面板关闭事件
  const closePanel = () => {
    // 发送面板关闭事件
    emit('closed', {})
  }

  // 初始化组件
  onBeforeMount(() => {
    _init()
  })

  // 监听symbol的变化
  watch(
    () => props.symbol,
    () => {
      _init()
    }
  )

  // 监听showTitle的变化
  watch(
    () => props.showTitle,
    showTitle => {
      state.showTitle = showTitle
    }
  )

  // 状态数据
  const state = reactive({
    // 符号JSON对象
    symbol: null,
    // 轮廓样式
    lineStyles: null,
    // 符号样式类型名称，分为纯色样式和矢量样式
    symbolStyleName: '纯色样式',
    // 已使用过的填充颜色，保留三个
    usedColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 已使用过的轮廓颜色，保留三个
    usedLineColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 是否显示样式选择面板
    showStyle: false,
    // 符号样式对应的图片
    stylePictureUrl: '',
    // 符号样式对应的图片地址
    stylePictures: {
      dash_dot_line: dashDotLine,
      dash_line: dashLine,
      dot_line: dotLine,
      long_dash_dot_dot_line: longDashDotDotLine,
      long_dash_dot_line: longDashDotLine,
      long_dash_line: longDashLine,
      short_dash_dot_dot_line: shortDashDotDotLine,
      short_dash_dot_line: shortDashDotLine,
      short_dash_line: shortDashLine,
      short_dot_line: shortDotLine,
      solid_line: solidLine
    },
    // 是否显示标题
    showTitle: props.showTitle
  })

  return {
    ...toRefs(state),
    showStylePanel,
    changeSymbol,
    clearColor,
    clearOutlineColor,
    changeColor,
    changeOutlineColor,
    useHistoryColor,
    useOutlineHistoryColor,
    closePanel,
    closedSymbolStyle,
    _styleChanged
  }
}
