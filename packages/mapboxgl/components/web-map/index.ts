import { withInstall } from '@mapgis/client-vue-ui-utils'
import WebMap from './web-map.vue'

export default withInstall(WebMap, 'mapboxgl')

export * from './types'
export * from './use-web-map'
export type { WebMapInstance } from './instance'
