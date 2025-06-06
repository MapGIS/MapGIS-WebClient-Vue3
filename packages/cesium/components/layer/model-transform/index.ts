import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelTransform from './model-transform.vue'

export default withInstall(ModelTransform)

export * from './types'
export * from './use-model-transform'
export type { ModelTransformInstance } from './instance'
