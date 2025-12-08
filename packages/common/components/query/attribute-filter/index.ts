import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeFilter from './attribute-filter.vue'

export default withInstall(AttributeFilter, 'common')

export * from './types'
export * from './use-attribute-filter'
export type { AttributeFilterInstance } from './instance'
