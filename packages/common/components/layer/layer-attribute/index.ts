import { withInstall } from '@mapgis/webClient-vue3-ui-utils'
import LayerAttribute from './layer-attribute.vue'

export default withInstall(LayerAttribute)

export * from './types'
export * from './use-layer-attribute'
export type { LayerAttributeInstance } from './instance'
