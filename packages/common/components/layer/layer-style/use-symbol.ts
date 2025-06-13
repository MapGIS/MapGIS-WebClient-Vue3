import { reactive, toRefs, watch, onBeforeMount } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolProps, SymbolEmits } from './types'
import { formatSymbol } from '@mapgis/webclient-vue3-common-utils'
import { useView } from '@mapgis/webclient-vue3-common-hooks'

export const useSymbol = (props: SymbolProps, emit: SetupContext<SymbolEmits>['emit']) => {
  const { zondy } = useView()
  const { SymbolType } = zondy.enum
  void props
  void emit

  /**
   * 初始化方法
   */
  const _init = () => {
    state.symbol = formatSymbol(props.symbol, zondy)
  }

  /**
   * 更新符号
   * @param {any} payload 事件对象
   * @param {any} [payload.symbol] 符号对象，支持SimpleMarkerSymbol、SimpleFillSymbol、SimpleLineSymbol、MapGISTextSymbol、PictureMarkerSymbol、PictureFillSymbol、TextSymbol
   */
  const _symbolChanged = (payload: any) => {
    // 发送符号改变事件
    emit('symbolChanged', payload)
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
    // 是否显示标题
    showTitle: false
  })

  return { ...toRefs(state), SymbolType, _symbolChanged, closePanel }
}
