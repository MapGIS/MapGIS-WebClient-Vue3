import { withInstall } from '@mapgis/client-vue-ui-utils'
import Skyline from './skyline.vue'

export default withInstall(Skyline)

export * from './types'
export * from './use-skyline'
export type { SkylineInstance } from './instance'
