import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ColorCheckbox from './color-checkbox.vue'
import ColorCheckboxGroup from './color-checkbox-group.vue'

export default withInstall(ColorCheckbox, { ColorCheckboxGroup })

export * from './types'
export * from './use-color-checkbox'
export * from './use-color-checkbox-group'
export type { ColorCheckboxInstance, ColorCheckboxGroupInstance } from './instance'
