import { withInstall } from '@mapgis/client-vue-ui-utils'
import SceneProjector from './scene-projector.vue'

export default withInstall(SceneProjector)

export * from './types'
export * from './use-scene-projector'
export type { SceneProjectorInstance } from './instance'
