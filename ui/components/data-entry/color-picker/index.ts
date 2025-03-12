import { withInstall } from '@mapgis/client-vue-ui-utils'
import ColorPicker from './color-picker.vue'

export default withInstall(ColorPicker)

export * from './types'
export * from './use-color-picker'
export type { ColorPickerInstance } from './instance'
