import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import WebMap from './web-map.vue'

export default withInstall(WebMap, 'mapboxgl')

export * from './types'
export * from './use-web-map'
export type { WebMapInstance } from './instance'
