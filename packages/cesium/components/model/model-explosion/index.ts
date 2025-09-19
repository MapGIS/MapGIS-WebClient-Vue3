import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelExplosion from './model-explosion.vue'

export default withInstall(ModelExplosion, 'cesium')

export * from './types'
export * from './use-model-explosion'
export type { ModelExplosionInstance } from './instance'
