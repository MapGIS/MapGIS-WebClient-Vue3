import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneFreeRoaming from './scene-free-roaming.vue'

export default withInstall(SceneFreeRoaming, 'cesium')

export * from './types'
export * from './use-scene-free-roaming'
export type { SceneFreeRoamingInstance } from './instance'
