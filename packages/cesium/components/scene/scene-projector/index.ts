import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneProjector from './scene-projector.vue'

export default withInstall(SceneProjector, 'cesium')

export * from './types'
export * from './use-scene-projector'
export type { SceneProjectorInstance } from './instance'
