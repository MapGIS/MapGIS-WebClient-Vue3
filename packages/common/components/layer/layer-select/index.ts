import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LayerSelect from './layer-select.vue'

export default withInstall(LayerSelect, 'common')

export * from './types'
export * from './use-layer-select'
export type { LayerSelectInstance } from './instance'
