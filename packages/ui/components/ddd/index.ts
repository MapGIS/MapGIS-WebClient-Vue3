import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Ddd from './ddd.vue'

export default withInstall(Ddd)

export * from './types'
export * from './use-ddd'
export type { DddInstance } from './instance'
