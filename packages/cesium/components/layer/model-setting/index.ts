import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import ModelSetting from './model-setting.vue'

export default withInstall(ModelSetting)

export * from './types'
export * from './use-model-setting'
export type { ModelSettingInstance } from './instance'
