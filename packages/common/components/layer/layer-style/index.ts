import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LayerStyle from './layer-style.vue'
import LayerStyleSimpleTheme from './layer-style-simple-theme.vue'
import LayerStyleUniqueTheme from './layer-style-unique-theme.vue'
import LayerStyleRangeTheme from './layer-style-range-theme.vue'
import LayerStyleGraduatedSymbolTheme from './layer-style-graduated-symbol-theme.vue'

export default withInstall(LayerStyle, 'common', {
  LayerStyleSimpleTheme,
  LayerStyleUniqueTheme,
  LayerStyleRangeTheme,
  LayerStyleGraduatedSymbolTheme
})

export * from './types'
export * from './use-layer-style'
export * from './use-layer-style-simple-theme'
export * from './use-layer-style-unique-theme'
export * from './use-layer-style-range-theme'
export * from './use-layer-style-graduated-symbol-theme'

export type { LayerStyleInstance } from './instance'
export type { LayerStyleSimpleThemeInstance } from './instance'
export type { LayerStyleUniqueThemeInstance } from './instance'
export type { LayerStyleRangeThemeInstance } from './instance'
export type { LayerStyleGraduatedSymbolThemeInstance } from './instance'
