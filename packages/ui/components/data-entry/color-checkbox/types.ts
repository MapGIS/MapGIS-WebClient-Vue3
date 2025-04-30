import { isString, isNumber, isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import { isArray } from 'lodash-es'
import type { ExtractPropTypes } from 'vue'

export const colorCheckboxProps = {
  /**
   * @description 颜色
   */
  color: {
    type: String,
    required: true
  },
  /**
   * @description 颜色选中后对应的值
   */
  value: {
    type: [String, Number],
    required: true
  },
  /**
   * @description 指定当前是否选中
   */
  checked: {
    type: Boolean,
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
  /**
   * @description 默认选中的选项
   */
  defaultValues: {
    type: Array,
    default: () => []
  },
  /**
   * @description 是否多选
   */
  multiple: {
    type: Boolean,
    default: false
  }
}

export const colorCheckboxGroupEmits = {
  change: (values, colors) => isArray(values) && isArray(colors)
}

export type ColorCheckboxGroupProps = ExtractPropTypes<typeof colorCheckboxGroupProps>
export type ColorCheckboxGroupEmits = typeof colorCheckboxGroupEmits
