import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import Ppp from './ppp.vue'

export default withInstall(Ppp)

export * from './types'
export * from './use-ppp'
export type { PppInstance } from './instance'
