import { toRefs, reactive } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleRendererProps, SymbolStyleRendererEmits } from './types'
import { useSymbol } from '@mapgis/webclient-vue3-common-hooks'

export const useSymbolStyleRenderer = (
  props: SymbolStyleRendererProps,
  emit: SetupContext<SymbolStyleRendererEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { symbol, isSimpleMarkerSymbol, isSimpleLineSymbol, isSimpleFillSymbol, isSimpleTextSymbol } = useSymbol(
    props,
    emit
  )

  const state = reactive({})

  return {
    ...toRefs(state),
    symbol,
    isSimpleMarkerSymbol,
    isSimpleLineSymbol,
    isSimpleFillSymbol,
    isSimpleTextSymbol
  }
}
