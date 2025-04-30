import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Bbb from './bbb.vue'
import BbbXxx from './bbb-xxx.vue'

export default withInstall(Bbb, { BbbXxx })

export * from './types'
export * from './use-bbb'
export * from './use-bbb-xxx'
export type { BbbInstance, BbbXxxInstance } from './instance'
