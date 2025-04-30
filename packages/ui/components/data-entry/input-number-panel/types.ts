import { isNumber } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const inputNumberPanelProps = {
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'medium',
    validator: v => ['small', 'medium', 'large'].includes(v)
  },
  /**
   * @description 标题
   */
  label: {
    type: String,
    default: ''
  },
  /**
   * @description 数值
   */
  value: {
    type: Number,
    default: 0
  },
  /**
   * @description 提示
   */
  tooltip: {
    type: String
  },
  /**
   * @description 数字范围
   */
  range: {
    type: Array,
    default: () => [-Infinity, Infinity]
  },
  /**
   * @description 是否显示数字范围
   */
  rangeShow: {
    type: Boolean,
    default: true
  },
  /**
   * @description 滑动输入条步长
   */
  step: {
    type: Number,
    default: 1
  },
  /**
   * @description 是否显示滑动输入条
   */
  slider: {
    type: Boolean,
    default: true
  },
  /**
   * @description 标签布局，同 <Col> 组件，设置 span offset 值，如 {span: 3, offset: 12} 或 sm: {span: 3, offset: 12}
   */
  labelCol: {
    type: Object,
    default: () => {
      return { span: 14 }
    }
  },
  /**
   * @description 需要为输入控件设置布局样式时，使用该属性，用法同 labelCol
   */
  wrapperCol: {
    type: Object,
    default: () => {
      return { span: 10 }
    }
  },
  /**
   * @description 面板样式
   */
  panelStyle: {
    type: Object
  },
  /**
   * @description 是否禁用
   */
  disabled: {
    type: Boolean,
    default: false
  },
  /**
   * @description 标题是否加粗
   */
  isLabelBold: {
    type: Boolean,
    default: false
  },
  /**
   * @description 带标签的 input，设置后置标签
   */
  addonAfter: {
    type: String
  },
  /**
   * @description 带标签的 input，设置前置标签
   */
  addonBefore: {
    type: String
  }
}

export const inputNumberPanelEmits = {
  'update:value': value => isNumber(value),
  change: value => isNumber(value)
}

export type InputNumberPanelProps = ExtractPropTypes<typeof inputNumberPanelProps>
export type InputNumberPanelEmits = typeof inputNumberPanelEmits
