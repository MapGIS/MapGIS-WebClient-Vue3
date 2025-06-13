import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { TextSymbolProps, TextSymbolEmits } from './types'
import { formatSymbol, EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useTextSymbol = (props: TextSymbolProps, emit: SetupContext<TextSymbolEmits>['emit']) => {
  const { zondy, viewState } = useView()
  void props
  void emit

  /**
   * 初始化方法
   */
  const _init = () => {
    state.symbol = formatSymbol(props.symbol, zondy)
    if (viewState.engine === EngineEnum.MapboxGL) {
      state.showBackgroundColor = false
    }
    if (viewState.engine === EngineEnum.Leaflet) {
      state.showBorderLine = true
    }
  }

  /**
   * 更新符号
   */
  const changeSymbol = () => {
    const symbol = new zondy.symbol.TextSymbol(state.symbol)
    // 发送符号改变事件
    emit('symbolChanged', { symbol: symbol })
  }

  // 发送面板关闭事件
  const closePanel = () => {
    emit('closed', {})
  }

  /**
   * 选择历史颜色，并更新符号
   * @param {String} color Color-Picker组件返回的颜色字符串
   * @param {String} colorName 要更改的颜色属性名
   */
  const useColor = (color: string, colorName: string) => {
    state.symbol[colorName] = color
    changeSymbol()
  }

  /**
   * 更新颜色，之后更新符号
   * @param {String} historyColor 要更新的历史颜色名
   * @param {String} color 要更新的颜色值
   */
  const changeColor = (historyColor: string, color: string) => {
    state[historyColor].shift()
    state[historyColor].push(color)
    changeSymbol()
  }

  /**
   * 清空历史颜色，将颜色设置为白色，之后更新符号
   * @param {String} historyColor 要清空的历史颜色名
   * @param {String} colorName 要更新的颜色属性名
   */
  const clearHistoryColor = (historyColor: string, colorName: string) => {
    state[historyColor] = ['rgb(255, 255, 255)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)']
    state.symbol[colorName] = 'rgb(255, 255, 255)'
    changeSymbol()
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
    // 已使用过的填充颜色，保留三个
    usedColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 已使用过的背景填充颜色，保留三个
    usedBackgroundColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 已使用过的文字边框颜色，保留三个
    usedBorderLineColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 已使用过的光晕颜色，保留三个
    usedHaloColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 是否显示背景颜色，当引擎类型为MapboxGL时，不支持该参数
    showBackgroundColor: false,
    // 是否显示背景颜色，当引擎类型为Leaflet时，才支持该参数
    showBorderLine: false,
    // 是否显示标题
    showTitle: props.showTitle
  })

  return { ...toRefs(state), closePanel, useColor, changeSymbol, changeColor, clearHistoryColor }
}
