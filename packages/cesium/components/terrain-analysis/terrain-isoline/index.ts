import { withInstall } from '@mapgis/client-vue-ui-utils'
import TerrainIsoline from './terrain-isoline.vue'

export default withInstall(TerrainIsoline, 'cesium')

export * from './types'
export * from './use-terrain-isoline'
export type { TerrainIsolineInstance } from './instance'
