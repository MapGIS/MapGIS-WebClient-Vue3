import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import MapCompare from './map-compare.vue'

export default withInstall(MapCompare, 'mapboxgl')

export * from './types'
export * from './use-map-compare'
export type { MapCompareInstance } from './instance'
