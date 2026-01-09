import { isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const switchPanelProps = {
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'default',
    validator: v => ['default', 'small'].includes(v)
  },
  /**
   * @description 标题
   */
  label: {
    type: String,
    default: ''
  },
  /**
   * @description 是否显示标题
   */
  showLabel: {
    type: Boolean,
    default: true
  },
  /**
   * @description 提示
   */
  tooltip: String,
  /**
   * @description 开关状态
   */
  checked: {
    type: Boolean,
    default: false
  },
  /**
   * @description 开关是否禁用
   */
  disabled: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有上边距
   */
  hasTopMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有下边距
   */
  hasBottomMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description 标题是否加粗
   */
  isTitleBold: {
    type: Boolean,
    default: true
  },
  /**
   * @description 表单布局类型（表单显示在默认插槽）
   */
  layout: {
    type: String,
    default: 'vertical',
    validator: v => ['horizontal', 'vertical', 'inline'].includes(v)
  },
  /**
   * @description 标签布局，同 <Col> 组件，设置 span offset 值，如 {span: 3, offset: 12} 或 sm: {span: 3, offset: 12}
   */
  labelCol: {
    type: Object,
    default: () => {
      return { span: 7 }
    }
  },
  /**
   * @description 需要为输入控件设置布局样式时，使用该属性，用法同 labelCol
   */
  wrapperCol: {
    type: Object,
    default: () => {
      return { span: 17 }
    }
  },
  /**
   * @description 是否显示冒号
   */
  colon: {
    type: Boolean,
    default: false
  },
  /**
   * @description 表单高度
   */
  height: {
    type: String,
    default: 'fit-content'
  }
}

export const switchPanelEmits = {
  'update:checked': (checked: boolean) => isBoolean(checked)
}

export type SwitchPanelProps = ExtractPropTypes<typeof switchPanelProps>
export type SwitchPanelEmits = typeof switchPanelEmits
