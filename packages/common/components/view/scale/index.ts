import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Scale from './scale.vue'

export default withInstall(Scale, 'common')

export * from './types'
export * from './use-scale'
export type { ScaleInstance } from './instance'
