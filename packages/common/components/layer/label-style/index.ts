import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LabelStyle from './label-style.vue'

export default withInstall(LabelStyle, 'common')

export * from './types'
export * from './use-label-style'
export type { LabelStyleInstance } from './instance'
