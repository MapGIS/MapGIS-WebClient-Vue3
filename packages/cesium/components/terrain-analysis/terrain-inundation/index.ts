import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import TerrainInundation from './terrain-inundation.vue'

export default withInstall(TerrainInundation, 'cesium')

export * from './types'
export * from './use-terrain-inundation'
export type { TerrainInundationInstance } from './instance'
