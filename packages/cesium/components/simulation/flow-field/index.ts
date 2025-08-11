import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import FlowField from './flow-field.vue'

export default withInstall(FlowField, 'cesium')

export * from './types'
export * from './use-flow-field'
export type { FlowFieldInstance } from './instance'
