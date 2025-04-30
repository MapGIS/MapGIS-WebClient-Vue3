import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const settingFormProps = {
  /**
   * @description 是否是紧凑布局
   */
  compact: {
    type: Boolean,
    default: true
  },
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'mini',
    validator: v => ['mini', 'default'].includes(v)
  },
  /**
   * @description 隐藏所有表单项的必选标记
   */
  hideRequiredMark: {
    type: Boolean,
    default: false
  },
  /**
   * @description 标签对齐方式
   */
  labelAlign: {
    type: String,
    default: 'left',
    validator: v => ['left', 'right'].includes(v)
  },
  /**
   * @description 内容对齐方式
   */
  wrapperAlign: {
    type: String,
    default: 'right',
    validator: v => ['left', 'right'].includes(v)
  },
  /**
   * @description 表单布局
   */
  layout: {
    type: String,
    default: 'horizontal',
    validator: v => ['horizontal', 'vertical', 'inline'].includes(v)
  },
  /**
   * @description 表单项布局方式(栅格或固定)
   */
  itemLayout: {
    type: String,
    default: 'fixed',
    validator: v => ['grid', 'fixed'].includes(v)
  },
  /**
   * @description
   */
  labelCol: {
    type: Object,
    default() {
      return { span: 8 }
    }
  },
  /**
   * @description
   */
  wrapperCol: {
    type: Object,
    default() {
      return { span: 16 }
    }
  },
  /**
   * @description
   */
  labelWidth: {
    type: Number,
    default: 90
  },
  /**
   * @description
   */
  wrapperWidth: {
    type: [Number, String],
    default: 170
  },
  /**
   * @description
   */
  colon: {
    type: Boolean,
    default: false
  },
  /**
   * @description
   */
  noLastMarginBottom: {
    type: Boolean,
    default: false
  }
}

export const settingFormEmits = { submit: (e: Event) => e instanceof Event }

export type SettingFormProps = ExtractPropTypes<typeof settingFormProps>
export type SettingFormEmits = typeof settingFormEmits
