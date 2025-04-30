import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneRotate from './scene-rotate.vue'

export default withInstall(SceneRotate, 'cesium')

export * from './types'
export * from './use-scene-rotate'
export type { SceneRotateInstance } from './instance'
