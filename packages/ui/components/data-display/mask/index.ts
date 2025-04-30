import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Mask from './mask.vue'

export default withInstall(Mask)

export * from './types'
export * from './use-mask'
export type { MaskInstance } from './instance'
