import { isNumber } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const inputNumberPanelProps = {
  size: {
    type: String,
    default: 'medium',
    validator: v => ['small', 'medium', 'large'].includes(v)
  },
  label: {
    type: String,
    default: '标题'
  },
  value: {
    type: Number,
    default: 0
  },
  tooltip: {
    type: String
  },
  range: {
    type: Array,
    default: () => [-Infinity, Infinity]
  },
  rangeShow: {
    type: Boolean,
    default: true
  },
  step: {
    type: Number,
    default: 1
  },
  labelCol: {
    type: Object,
    default: () => {
      return { span: 14 }
    }
  },
  wrapperCol: {
    type: Object,
    default: () => {
      return { span: 10 }
    }
  },
  panelStyle: {
    type: Object
  },
  slider: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  }
}

export const inputNumberPanelEmits = { 'update:value': value => isNumber(value) }

export type InputNumberPanelProps = ExtractPropTypes<typeof inputNumberPanelProps>
export type InputNumberPanelEmits = typeof inputNumberPanelEmits
