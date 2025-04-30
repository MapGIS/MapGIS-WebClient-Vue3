import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ColorPickPanel from './color-pick-panel.vue'

export default withInstall(ColorPickPanel)

export * from './types'
export * from './use-color-pick-panel'
export type { ColorPickPanelInstance } from './instance'
