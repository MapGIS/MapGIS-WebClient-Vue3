import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Screenshot from './screenshot.vue'

export default withInstall(Screenshot, 'common')

export * from './types'
export * from './use-screenshot'
export type { ScreenshotInstance } from './instance'
