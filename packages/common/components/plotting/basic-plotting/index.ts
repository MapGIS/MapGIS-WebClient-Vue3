import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import BasicPlotting from './basic-plotting.vue'

export default withInstall(BasicPlotting, 'common')

export * from './types'
export * from './use-basic-plotting'
export type { BasicPlottingInstance } from './instance'
