import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export type NavPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export type Offset = Partial<Record<'top' | 'right' | 'bottom' | 'left', number | string>>

export const mapSettingProps = {
  /**
   * @description 是否显示罗盘控件
   */
  compass: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示缩放控件
   */
  zoom: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示状态栏
   */
  statusbar: {
    type: Boolean,
    default: true
  },
  /**
   * @description 控件位置
   */
  navPosition: {
    type: String as PropType<NavPosition>,
    default: 'bottom-right'
  },
  /**
   * @description 控件偏移距离
   */
  navOffset: {
    type: Object as PropType<Offset>,
    default: { bottom: 30, right: 20 }
  }
}

export const mapSettingEmits = {}

export type MapSettingProps = ExtractPropTypes<typeof mapSettingProps>
export type MapSettingEmits = typeof mapSettingEmits
