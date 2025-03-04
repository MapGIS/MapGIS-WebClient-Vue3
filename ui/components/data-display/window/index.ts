import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import Window from './window.vue'

export default withInstall(Window)

export * from './types'
export * from './use-window'
export type { WindowInstance } from './instance'
