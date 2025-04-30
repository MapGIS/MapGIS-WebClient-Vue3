import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Vvv from './vvv.vue'
import VvvXxx from './vvv-xxx.vue'

export default withInstall(Vvv, { VvvXxx })

export * from './types'
export * from './use-vvv'
export * from './use-vvv-xxx'
export type { VvvInstance, VvvXxxInstance } from './instance'
