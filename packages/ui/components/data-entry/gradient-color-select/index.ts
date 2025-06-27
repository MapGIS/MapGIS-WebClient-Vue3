import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import GradientColorSelect from './gradient-color-select.vue'

export default withInstall(GradientColorSelect, 'ui')

export * from './types'
export * from './use-gradient-color-select'
export type { GradientColorSelectInstance } from './instance'
