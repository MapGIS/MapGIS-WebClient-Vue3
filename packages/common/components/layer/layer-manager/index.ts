import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LayerManager from './layer-manager.vue'

export default withInstall(LayerManager)

export * from './types'
export * from './use-layer-manager'
export type { LayerManagerInstance } from './instance'
