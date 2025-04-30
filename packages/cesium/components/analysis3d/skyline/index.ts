import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Skyline from './skyline.vue'

export default withInstall(Skyline, 'cesium')

export * from './types'
export * from './use-skyline'
export type { SkylineInstance } from './instance'
