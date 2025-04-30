import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import TerrainSlope from './terrain-slope.vue'

export default withInstall(TerrainSlope, 'cesium')

export * from './types'
export * from './use-terrain-slope'
export type { TerrainSlopeInstance } from './instance'
