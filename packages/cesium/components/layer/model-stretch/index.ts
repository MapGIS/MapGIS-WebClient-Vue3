import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelStretch from './model-stretch.vue'

export default withInstall(ModelStretch)

export * from './types'
export * from './use-model-stretch'
export type { ModelStretchInstance } from './instance'
