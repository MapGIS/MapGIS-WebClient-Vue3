import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import Mask from './mask.vue'

export default withInstall(Mask)

export * from './types'
export * from './use-mask'
export type { MaskInstance } from './instance'
