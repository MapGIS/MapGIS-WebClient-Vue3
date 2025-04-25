import { withInstall } from '@mapgis/client-vue-ui-utils'
import ScenePathRoaming from './scene-path-roaming.vue'

export default withInstall(ScenePathRoaming, 'cesium')

export * from './types'
export * from './use-scene-path-roaming'
export type { ScenePathRoamingInstance } from './instance'
