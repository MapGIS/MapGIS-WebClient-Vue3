import { withInstall } from '@mapgis/webClient-vue3-ui-utils'
import LayerInfo from './layer-info.vue'

export default withInstall(LayerInfo)

export * from './types'
export * from './use-layer-info'
export type { LayerInfoInstance } from './instance'
