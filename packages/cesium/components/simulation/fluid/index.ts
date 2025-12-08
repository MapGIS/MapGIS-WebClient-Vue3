import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Fluid from './fluid.vue'

export default withInstall(Fluid, 'cesium')

export * from './types'
export * from './use-fluid'
export type { FluidInstance } from './instance'
