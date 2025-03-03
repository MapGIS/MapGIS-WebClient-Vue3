import { isString, isBoolean, isArray } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const imgCheckboxProps = {
  img: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  checked: {
    type: Boolean,
    required: false,
    default: false
  }
}

export const imgCheckboxEmits = {
  change: ({ value, checked }: { value: string; checked: boolean }) => isString(value) && isBoolean(checked)
}

export type ImgCheckboxProps = ExtractPropTypes<typeof imgCheckboxProps>
export type ImgCheckboxEmits = typeof imgCheckboxEmits

export const imgCheckboxGroupProps = {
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

export const imgCheckboxGroupEmits = { change: values => isArray(values) }

export type ImgCheckboxGroupProps = ExtractPropTypes<typeof imgCheckboxGroupProps>
export type ImgCheckboxGroupEmits = typeof imgCheckboxGroupEmits
