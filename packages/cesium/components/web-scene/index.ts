import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import WebScene from './web-scene.vue'

export default withInstall(WebScene, 'cesium')

export * from './types'
export * from './use-web-scene'
export type { WebSceneInstance } from './instance'
