import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneCompare from './scene-compare.vue'

export default withInstall(SceneCompare, 'cesium')

export * from './types'
export * from './use-scene-compare'
export type { SceneCompareInstance } from './instance'
