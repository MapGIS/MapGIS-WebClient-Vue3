import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import BasicMeasure from './basic-measure.vue'

export default withInstall(BasicMeasure, 'common')

export * from './types'
export * from './use-basic-measure'
export type { BasicMeasureInstance } from './instance'
