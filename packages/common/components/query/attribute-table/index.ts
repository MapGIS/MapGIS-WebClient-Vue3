import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeTable from './attribute-table.vue'
import AttributeTableList from './attribute-table-list.vue'
import AttributeTableGroupList from './attribute-table-group-list.vue'

export default withInstall(AttributeTable, 'common', { AttributeTableList, AttributeTableGroupList })

export * from './types'
export * from './use-attribute-table'
export * from './use-attribute-table-list'
export * from './use-attribute-table-group-list'

export type { AttributeTableInstance, AttributeTableListInstance, AttributeTableGroupListInstance } from './instance'
