import { toRefs, reactive } from 'vue'
import type { SetupContext } from 'vue'
import type { SymbolStyleLineProps, SymbolStyleLineEmits } from './types'
import { useSymbol, useView } from '@mapgis/webclient-vue3-common-hooks'
import { getLineStyles } from '@mapgis/webclient-vue3-common-utils'
import dashLine from './images/dash-line.png'
import dashDotLine from './images/dash-dot-line.png'
import dotLine from './images/dot-line.png'
import longDashDotDotLine from './images/long-dash-dot-dot-line.png'
import longDashDotLine from './images/long-dash-dot-line.png'
import longDashLine from './images/long-dash-line.png'
import shortDashDotDotLine from './images/short-dash-dot-dot-line.png'
import shortDashDotLine from './images/short-dash-dot-line.png'
import shortDashLine from './images/short-dash-line.png'
import shortDotLine from './images/short-dot-line.png'
import solidLine from './images/solid-line.png'

export const useSymbolStyleLine = (props: SymbolStyleLineProps, emit: SetupContext<SymbolStyleLineEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()

  const { symbol, wrapperComponent, lineTypes, isLineSymbol, isSimpleLineSymbol, updateSymbol, updateSymbolType } =
    useSymbol(props, emit)

  const state = reactive({
    lineStyles: getLineStyles({
      engine: viewState.engine
    }),
    stylePictures: {
      dash: dashLine,
      'dash-dot': dashDotLine,
      dot: dotLine,
      'long-dash-dot-dot': longDashDotDotLine,
      'long-dash-dot': longDashDotLine,
      'long-dash': longDashLine,
      'short-dash-dot-dot': shortDashDotDotLine,
      'short-dash-dot': shortDashDotLine,
      'short-dash': shortDashLine,
      'short-dot': shortDotLine,
      solid: solidLine
    }
  })

  return {
    ...toRefs(state),
    symbol,
    wrapperComponent,
    lineTypes,
    isLineSymbol,
    isSimpleLineSymbol,
    updateSymbol,
    updateSymbolType
  }
}
