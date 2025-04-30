import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelSection from './model-section.vue'

export default withInstall(ModelSection, 'cesium')

export * from './types'
export * from './use-model-section'
export type { ModelSectionInstance } from './instance'
