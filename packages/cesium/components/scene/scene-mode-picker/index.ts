import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SceneModePicker from './scene-mode-picker.vue'

export default withInstall(SceneModePicker, 'cesium')

export * from './types'
export * from './use-scene-mode-picker'
export type { SceneModePickerInstance } from './instance'
