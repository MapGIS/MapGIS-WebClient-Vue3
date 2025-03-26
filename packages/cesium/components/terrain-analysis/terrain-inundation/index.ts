import { withInstall } from '@mapgis/client-vue-ui-utils'
import TerrainInundation from './terrain-inundation.vue'

export default withInstall(TerrainInundation)

export * from './types'
export * from './use-terrain-inundation'
export type { TerrainInundationInstance } from './instance'
