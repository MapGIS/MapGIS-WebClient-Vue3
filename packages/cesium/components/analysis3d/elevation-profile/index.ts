import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ElevationProfile from './elevation-profile.vue'

export default withInstall(ElevationProfile, 'cesium')

export * from './types'
export * from './use-elevation-profile'
export type { ElevationProfileInstance } from './instance'
