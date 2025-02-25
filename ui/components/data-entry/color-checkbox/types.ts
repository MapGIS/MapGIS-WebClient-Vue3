import { isString, isNumber, isBoolean } from '@mapgis/webclient-vue-ui-utils'
import { isArray } from 'lodash-es'
import type { ExtractPropTypes } from 'vue'

export const colorCheckboxProps = {
  color: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  checked: {
    type: Boolean,
    required: false,
    default: false
  }
}

export const colorCheckboxEmits = {
  change: ({ value, color, checked }: { value: string | number; color: string; checked: boolean }) =>
    (isString(value) || isNumber(value)) && isString(color) && isBoolean(checked)
}

export type ColorCheckboxProps = ExtractPropTypes<typeof colorCheckboxProps>
export type ColorCheckboxEmits = typeof colorCheckboxEmits

export const colorCheckboxGroupProps = {
  defaultValues: {
    type: Array,
    required: false,
    default: () => []
  },
  multiple: {
    type: Boolean,
    required: false,
    default: false
  }
}

export const colorCheckboxGroupEmits = {
  change: (values, colors) => isArray(values) && isArray(colors)
}

export type ColorCheckboxGroupProps = ExtractPropTypes<typeof colorCheckboxGroupProps>
export type ColorCheckboxGroupEmits = typeof colorCheckboxGroupEmits
