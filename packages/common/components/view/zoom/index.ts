import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Zoom from './zoom.vue'

export default withInstall(Zoom, 'common')

export * from './types'
export * from './use-zoom'
export type { ZoomInstance } from './instance'
