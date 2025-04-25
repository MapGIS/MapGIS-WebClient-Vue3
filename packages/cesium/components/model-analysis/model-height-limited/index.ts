import { withInstall } from '@mapgis/client-vue-ui-utils'
import ModelHeightLimited from './model-height-limited.vue'

export default withInstall(ModelHeightLimited, 'cesium')

export * from './types'
export * from './use-model-height-limited'
export type { ModelHeightLimitedInstance } from './instance'
