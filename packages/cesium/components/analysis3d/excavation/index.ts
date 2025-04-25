import { withInstall } from '@mapgis/client-vue-ui-utils'
import Excavation from './excavation.vue'

export default withInstall(Excavation, 'cesium')

export * from './types'
export * from './use-excavation'
export type { ExcavationInstance } from './instance'
