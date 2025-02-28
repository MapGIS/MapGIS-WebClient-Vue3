import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import ClassificationSetting from './classification-setting.vue'

export default withInstall(ClassificationSetting)

export * from './types'
export * from './use-classification-setting'
export type { ClassificationSettingInstance } from './instance'
