import { isString, isObject } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const colorPickerProps = {
  showColorText: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: 'rgb(255,255,102)'
  },
  disableAlpha: {
    type: Boolean,
    default: true
  },
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['small', 'default', 'large'].includes(v)
    }
  },
  showBorder: {
    type: Boolean,
    default: true
  },
  colorStyle: {
    type: Object
  },
  addonBefore: {
    type: String
  },
  disableConfirm: {
    type: Boolean,
    default: true
  }
}

export const colorPickerEmits = { 'update:color': color => isString(color), change: color => isObject(color) }

export type ColorPickerProps = ExtractPropTypes<typeof colorPickerProps>
export type ColorPickerEmits = typeof colorPickerEmits
