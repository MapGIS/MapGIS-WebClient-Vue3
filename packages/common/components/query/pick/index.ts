import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Pick from './pick.vue'

export default withInstall(Pick, 'common')

export * from './types'
export * from './use-pick'
export type { PickInstance } from './instance'
