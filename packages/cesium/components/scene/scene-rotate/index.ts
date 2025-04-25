import { withInstall } from '@mapgis/client-vue-ui-utils'
import SceneRotate from './scene-rotate.vue'

export default withInstall(SceneRotate, 'cesium')

export * from './types'
export * from './use-scene-rotate'
export type { SceneRotateInstance } from './instance'
