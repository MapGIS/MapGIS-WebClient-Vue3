import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import ColorsSetting from './colors-setting.vue'

export default withInstall(ColorsSetting)

export * from './types'
export * from './use-colors-setting'
export type { ColorsSettingInstance } from './instance'
