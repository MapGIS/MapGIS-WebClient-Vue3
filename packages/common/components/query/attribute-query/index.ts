import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AttributeQuery from './attribute-query.vue'

export default withInstall(AttributeQuery, 'common')

export * from './types'
export * from './use-attribute-query'
export type { AttributeQueryInstance } from './instance'
