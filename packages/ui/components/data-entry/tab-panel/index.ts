import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import TabPanel from './tab-panel.vue'

export default withInstall(TabPanel)

export * from './types'
export * from './use-tab-panel'
export type { TabPanelInstance } from './instance'
