import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeTable from './attribute-table.vue'

export default withInstall(AttributeTable, 'common')

export * from './types'

export type { AttributeTableInstance } from './instance'
