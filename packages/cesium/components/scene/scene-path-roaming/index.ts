import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ScenePathRoaming from './scene-path-roaming.vue'

export default withInstall(ScenePathRoaming, 'cesium')

export * from './types'
export * from './use-scene-path-roaming'
export type { ScenePathRoamingInstance } from './instance'
