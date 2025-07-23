import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SymbolStyle from './symbol-style.vue'
import SymbolStyleMarker from './symbol-style-marker.vue'
import SymbolStyleLine from './symbol-style-line.vue'
import SymbolStyleFill from './symbol-style-fill.vue'
import SymbolStyleText from './symbol-style-text.vue'
import SymbolStyleRenderer from './symbol-style-renderer.vue'

export default withInstall(SymbolStyle, 'common', {
  SymbolStyleMarker,
  SymbolStyleLine,
  SymbolStyleFill,
  SymbolStyleText,
  SymbolStyleRenderer
})

export * from './types'
export * from './use-symbol-style'
export * from './use-symbol-style-marker'
export * from './use-symbol-style-line'
export * from './use-symbol-style-fill'
export * from './use-symbol-style-text'
export * from './use-symbol-style-renderer'

export type {
  SymbolStyleInstance,
  SymbolStyleMarkerInstance,
  SymbolStyleLineInstance,
  SymbolStyleFillInstance,
  SymbolStyleTextInstance,
  SymbolStyleRendererInstance
} from './instance'
