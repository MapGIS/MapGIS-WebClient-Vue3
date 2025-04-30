import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SwitchPanel from './switch-panel.vue'

export default withInstall(SwitchPanel)

export * from './types'
export * from './use-switch-panel'
export type { SwitchPanelInstance } from './instance'
