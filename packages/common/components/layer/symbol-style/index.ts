import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SymbolStyle from './symbol-style.vue'
import SymbolStyleMarker from './symbol-style-marker.vue'
import SymbolStyleLine from './symbol-style-line.vue'
import SymbolStyleFill from './symbol-style-fill.vue'
import SymbolStyleText from './symbol-style-text.vue'

export default withInstall(SymbolStyle, 'common', {
  SymbolStyleMarker,
  SymbolStyleLine,
  SymbolStyleFill,
  SymbolStyleText
})

export * from './types'
export * from './use-symbol-style'
export * from './use-symbol-style-marker'
export * from './use-symbol-style-line'
export * from './use-symbol-style-fill'
export * from './use-symbol-style-text'

export type {
  SymbolStyleInstance,
  SymbolStyleMarkerInstance,
  SymbolStyleLineInstance,
  SymbolStyleFillInstance,
  SymbolStyleTextInstance
} from './instance'
