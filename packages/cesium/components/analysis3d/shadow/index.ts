import { withInstall } from '@mapgis/client-vue-ui-utils'
import Shadow from './shadow.vue'

export default withInstall(Shadow)

export * from './types'
export * from './use-shadow'
export type { ShadowInstance } from './instance'
