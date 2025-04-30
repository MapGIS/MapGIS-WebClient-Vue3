import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import Flatten from './flatten.vue'

export default withInstall(Flatten, 'cesium')

export * from './types'
export * from './use-flatten'
export type { FlattenInstance } from './instance'
