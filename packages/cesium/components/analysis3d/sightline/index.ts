import { withInstall } from '@mapgis/client-vue-ui-utils'
import Sightline from './sightline.vue'

export default withInstall(Sightline, 'cesium')

export * from './types'
export * from './use-sightline'
export type { SightlineInstance } from './instance'
