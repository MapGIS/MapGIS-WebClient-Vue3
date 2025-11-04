import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import BuildingGrow from './building-grow.vue'

export default withInstall(BuildingGrow, 'cesium')

export * from './types'
export * from './use-building-grow'
export type { BuildingGrowInstance } from './instance'
