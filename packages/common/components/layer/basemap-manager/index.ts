import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import BasemapManager from './basemap-manager.vue'

export default withInstall(BasemapManager, 'common')

export * from './types'
export * from './use-basemap-manager'
export type { BasemapManagerInstance } from './instance'
