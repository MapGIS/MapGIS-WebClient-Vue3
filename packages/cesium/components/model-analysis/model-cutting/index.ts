import { withInstall } from '@mapgis/client-vue-ui-utils'
import ModelCutting from './model-cutting.vue'

export default withInstall(ModelCutting, 'cesium')

export * from './types'
export * from './use-model-cutting'
export type { ModelCuttingInstance } from './instance'
