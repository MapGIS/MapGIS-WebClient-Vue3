import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import TerrainIsoline from './terrain-isoline.vue'

export default withInstall(TerrainIsoline, 'cesium')

export * from './types'
export * from './use-terrain-isoline'
export type { TerrainIsolineInstance } from './instance'
