import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import SettingForm from './setting-form.vue'

export default withInstall(SettingForm)

export * from './types'
export * from './use-setting-form'
export type { SettingFormInstance } from './instance'
