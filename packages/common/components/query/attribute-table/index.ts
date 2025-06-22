import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeTable from './attribute-table.vue'
import AttributeTableList from './attribute-table-list.vue'
import AttributeTableComposer from './attribute-table-composer.vue'

export default withInstall(AttributeTable, 'common', { AttributeTableList, AttributeTableComposer })

export * from './types'
export * from './use-attribute-table'
export * from './use-attribute-table-list'
export * from './use-attribute-table-composer'

export type { AttributeTableInstance, AttributeTableListInstance, AttributeTableComposerInstance } from './instance'
