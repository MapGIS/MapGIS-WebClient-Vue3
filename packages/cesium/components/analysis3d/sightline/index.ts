import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Sightline from './sightline.vue'

export default withInstall(Sightline, 'cesium')

export * from './types'
export * from './use-sightline'
export type { SightlineInstance } from './instance'
