import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import TerrainEarthwork from './terrain-earthwork.vue'

export default withInstall(TerrainEarthwork, 'cesium')

export * from './types'
export * from './use-terrain-earthwork'
export type { TerrainEarthworkInstance } from './instance'
