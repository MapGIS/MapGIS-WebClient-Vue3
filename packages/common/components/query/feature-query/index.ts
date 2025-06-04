import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import FeatureQuery from './feature-query.vue'

export default withInstall(FeatureQuery, 'common')

export * from './types'
export * from './use-feature-query'
export type { FeatureQueryInstance } from './instance'
