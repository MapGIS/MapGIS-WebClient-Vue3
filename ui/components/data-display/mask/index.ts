import { withInstall } from '@mapgis/client-vue-ui-utils'
import Mask from './mask.vue'

export default withInstall(Mask)

export * from './types'
export * from './use-mask'
export type { MaskInstance } from './instance'
