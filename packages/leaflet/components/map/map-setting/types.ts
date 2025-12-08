import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const mapSettingProps = {
  /**
   * @description 是否显示状态栏
   */
  statusbar: {
    type: Boolean,
    default: true
  }
}

export const mapSettingEmits = {}

export type MapSettingProps = ExtractPropTypes<typeof mapSettingProps>
export type MapSettingEmits = typeof mapSettingEmits
