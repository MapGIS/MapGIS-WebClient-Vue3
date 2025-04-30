import { isString, isBoolean, isArray } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const imgCheckboxProps = {
  /**
   * @description 图片 URL
   */
  img: {
    type: String,
    required: true
  },
  /**
   * @description 图片选中后对应的值
   */
  value: {
    type: String,
    required: true
  },
  /**
   * @description 图片标题
   */
  title: {
    type: String,
    required: true
  },
  /**
   * @description 指定当前是否选中
   */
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
  /**
   * @description 默认选中的选项
   */
  defaultValues: {
    type: Array,
    required: false,
    default: () => []
  },
  /**
   * @description 是否多选
   */
  multiple: {
    type: Boolean,
    required: false,
    default: false
  }
}

export const imgCheckboxGroupEmits = { change: values => isArray(values) }

export type ImgCheckboxGroupProps = ExtractPropTypes<typeof imgCheckboxGroupProps>
export type ImgCheckboxGroupEmits = typeof imgCheckboxGroupEmits
