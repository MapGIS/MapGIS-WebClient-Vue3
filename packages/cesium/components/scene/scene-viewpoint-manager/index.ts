import { withInstall } from '@mapgis/client-vue-ui-utils'
import SceneViewpointManager from './scene-viewpoint-manager.vue'

export default withInstall(SceneViewpointManager, 'cesium')

export * from './types'
export * from './use-scene-viewpoint-manager'
export type { SceneViewpointManagerInstance } from './instance'
