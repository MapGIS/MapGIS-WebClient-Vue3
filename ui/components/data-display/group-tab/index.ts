import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import GroupTab from './group-tab.vue'

export default withInstall(GroupTab)

export * from './types'
export * from './use-group-tab'
export type { GroupTabInstance } from './instance'
