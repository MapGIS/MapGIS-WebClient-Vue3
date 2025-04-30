import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelCutting from './model-cutting.vue'

export default withInstall(ModelCutting, 'cesium')

export * from './types'
export * from './use-model-cutting'
export type { ModelCuttingInstance } from './instance'
