import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelHeightLimited from './model-height-limited.vue'

export default withInstall(ModelHeightLimited, 'cesium')

export * from './types'
export * from './use-model-height-limited'
export type { ModelHeightLimitedInstance } from './instance'
