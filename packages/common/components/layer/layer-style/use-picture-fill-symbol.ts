import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { PictureFillSymbolProps, PictureFillSymbolEmits } from './types'
import { formatSymbol, EngineEnum } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const usePictureFillSymbol = (
  props: PictureFillSymbolProps,
  emit: SetupContext<PictureFillSymbolEmits>['emit']
) => {
  const { zondy, viewState } = useView()
  void props
  void emit

  /**
   * 初始化方法
   */
  const _init = () => {
    state.symbol = formatSymbol(props.symbol, zondy)
    if (viewState.engine === EngineEnum.Cesium) {
      state.showOffset = false
      state.showSize = false
    }
  }

  /**
   * 更新符号
   */
  const changeSymbol = () => {
    const symbol = new zondy.symbol.PictureFillSymbol(state.symbol)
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
   * 改变填充颜色，并更新符号
   */
  const changeColor = () => {
    state.usedColors.shift()
    state.usedColors.push(state.symbol.color)
    changeSymbol()
  }

  /**
   * 选择历史颜色，并更新符号
   * @param {String} color Color-Picker组件返回的颜色字符串
   */
  const useColor = (color: string) => {
    state.symbol.color = color
    changeSymbol()
  }

  // 发送面板关闭事件
  const closePanel = () => {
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
    // 已使用过的填充颜色，保留三个
    usedColors: ['rgb(248, 231, 28)', 'rgb(245, 166, 35)', 'rgb(208, 2, 27)'],
    // 是否显示标题
    showTitle: props.showTitle,
    // 是否显示偏移参数，当引擎类型为cesium时，不支持该参数
    showOffset: false,
    // 是否显示图片大小参数，当引擎类型为cesium时，不支持该参数
    showSize: false
  })

  return { ...toRefs(state), useColor, changeSymbol, clearColor, changeColor, closePanel }
}
