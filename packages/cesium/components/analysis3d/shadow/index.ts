import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Shadow from './shadow.vue'

export default withInstall(Shadow, 'cesium')

export * from './types'
export * from './use-shadow'
export type { ShadowInstance } from './instance'
