import { withInstall } from '@mapgis/client-vue-ui-utils'
import WebScene from './web-scene.vue'

export default withInstall(WebScene, 'cesium')

export * from './types'
export * from './use-web-scene'
export type { WebSceneInstance } from './instance'
