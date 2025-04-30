import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneViewpointManager from './scene-viewpoint-manager.vue'

export default withInstall(SceneViewpointManager, 'cesium')

export * from './types'
export * from './use-scene-viewpoint-manager'
export type { SceneViewpointManagerInstance } from './instance'
