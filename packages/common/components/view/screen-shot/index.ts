import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ScreenShot from './screen-shot.vue'

export default withInstall(ScreenShot, 'common')

export * from './types'
export * from './use-screen-shot'
export type { ScreenShotInstance } from './instance'
