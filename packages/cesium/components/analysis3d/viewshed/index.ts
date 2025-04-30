import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Viewshed from './viewshed.vue'

export default withInstall(Viewshed, 'cesium')

export * from './types'
export * from './use-viewshed'
export type { ViewshedInstance } from './instance'
