import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LayerStyle from './layer-style.vue'

export default withInstall(LayerStyle, 'common')

export * from './types'
export * from './use-layer-style'

export type { LayerStyleInstance } from './instance'
