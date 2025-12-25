import { toRefs, reactive } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleProps, SymbolStyleEmits } from './types'
import { useSymbol } from '@mapgis/webclient-vue3-common-hooks'

export const useSymbolStyle = (props: SymbolStyleProps, emit: SetupContext<SymbolStyleEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { symbol, wrapperComponent, renderMode, isMarkerSymbol, isLineSymbol, isFillSymbol, isTextSymbol } = useSymbol(
    props,
    emit
  )

  const state = reactive({})

  return {
    ...toRefs(state),
    symbol,
    wrapperComponent,
    renderMode,
    isMarkerSymbol,
    isLineSymbol,
    isFillSymbol,
    isTextSymbol
  }
}
