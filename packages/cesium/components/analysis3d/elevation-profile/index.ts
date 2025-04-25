import { withInstall } from '@mapgis/client-vue-ui-utils'
import ElevationProfile from './elevation-profile.vue'

export default withInstall(ElevationProfile, 'cesium')

export * from './types'
export * from './use-elevation-profile'
export type { ElevationProfileInstance } from './instance'
