import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import MapSetting from './map-setting.vue'

export default withInstall(MapSetting, 'mapboxgl')

export * from './types'
export * from './use-map-setting'
export type { MapSettingInstance } from './instance'
