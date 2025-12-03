import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AddData from './add-data.vue'
import AddDataList from './add-data-list.vue'

export default withInstall(AddData, 'common', { AddDataList })

export * from './types'
export * from './use-add-data'
export * from './use-add-data-list'
export type { AddDataInstance, AddDataListInstance } from './instance'
