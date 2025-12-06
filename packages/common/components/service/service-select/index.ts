import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ServiceSelect from './service-select.vue'

export default withInstall(ServiceSelect, 'common')

export * from './types'
export * from './use-service-select'
export type { ServiceSelectInstance } from './instance'
