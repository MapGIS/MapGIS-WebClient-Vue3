import { withInstall } from '@mapgis/components-liba-utils'
import Mmm from './mmm.vue'
import MmmXxx from './mmm-xxx.vue'

export default withInstall(Mmm, { MmmXxx })

export * from './types'
export * from './use-mmm'
export * from './use-mmm-xxx'
export type { MmmInstance, MmmXxxInstance } from './instance'
