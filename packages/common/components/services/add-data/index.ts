import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import AddData from './add-data.vue'
import AddDataUrl from './add-data-url.vue'

export default withInstall(AddData, 'common', { AddDataUrl })

export * from './types'
export * from './use-add-data'
export * from './use-add-data-url'
export type { AddDataInstance, AddDataUrlInstance } from './instance'
