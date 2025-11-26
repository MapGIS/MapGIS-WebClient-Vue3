import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import CityGrow from './city-grow.vue'

export default withInstall(CityGrow, 'cesium')

export * from './types'
export * from './use-city-grow'
export type { CityGrowInstance } from './instance'
