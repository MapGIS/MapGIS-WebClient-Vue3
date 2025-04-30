import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const settingFooterProps = {
  /**
   * @description 是否显示分割线
   */
  divider: {
    type: Boolean,
    default: true
  }
}

export const settingFooterEmits = {}

export type SettingFooterProps = ExtractPropTypes<typeof settingFooterProps>
export type SettingFooterEmits = typeof settingFooterEmits
