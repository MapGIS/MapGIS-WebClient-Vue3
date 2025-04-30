import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ImgCheckbox from './img-checkbox.vue'
import ImgCheckboxGroup from './img-checkbox-group.vue'

export default withInstall(ImgCheckbox, { ImgCheckboxGroup })

export * from './types'
export * from './use-img-checkbox'
export * from './use-img-checkbox-group'

export type { ImgCheckboxInstance, ImgCheckboxGroupInstance } from './instance'
