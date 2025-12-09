import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeStatistics from './attribute-statistics.vue'

export default withInstall(AttributeStatistics, 'common')

export * from './types'
export * from './use-attribute-statistics'
export type { AttributeStatisticsInstance } from './instance'
