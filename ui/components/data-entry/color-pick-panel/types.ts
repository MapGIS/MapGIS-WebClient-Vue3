import { isString, isObject } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const colorPickPanelProps = {
  size: {
    type: String,
    default: 'default',
    validator: v => ['small', 'default', 'large'].includes(v)
  },
  label: {
    type: String,
    default: '标题'
  },
  color: {
    type: String,
    default: 'rgb(255,255,102)'
  },
  showColorText: {
    type: Boolean,
    default: true
  },
  disableAlpha: {
    type: Boolean,
    default: true
  },
  disableConfirm: {
    type: Boolean,
    default: true
  },
  colorStyle: {
    type: Object
  },
  labelCol: {
    type: Number,
    default: 6
  },
  wrapperCol: {
    type: Number,
    default: 18
  }
}

export const colorPickPanelEmits = { 'update:color': color => isString(color), change: color => isObject(color) }

export type ColorPickPanelProps = ExtractPropTypes<typeof colorPickPanelProps>
export type ColorPickPanelEmits = typeof colorPickPanelEmits
