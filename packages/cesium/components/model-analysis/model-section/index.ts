import { withInstall } from '@mapgis/client-vue-ui-utils'
import ModelSection from './model-section.vue'

export default withInstall(ModelSection, 'cesium')

export * from './types'
export * from './use-model-section'
export type { ModelSectionInstance } from './instance'
