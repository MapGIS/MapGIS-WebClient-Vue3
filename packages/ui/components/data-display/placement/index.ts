import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Placement from './placement.vue'

export default withInstall(Placement)

export * from './types'
export * from './use-placement'
export type { PlacementInstance } from './instance'
