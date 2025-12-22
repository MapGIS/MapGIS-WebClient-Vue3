import { isString, isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const colorPickerProps = {
  /**
   * @description 是否显示颜色文本
   */
  showColorText: {
    type: Boolean,
    default: true
  },
  /**
   * @description 颜色值，可以是 16 进制形式或 rgb()、rgba()
   */
  color: {
    type: String,
    default: 'rgb(255,255,102)'
  },
  /**
   * @description 是否禁用透明度
   */
  disableAlpha: {
    type: Boolean,
    default: true
  },
  /**
   * @description 颜色字符串输出格式：'rgb' 或 'hex'，默认 'rgb'
   */
  colorFormat: {
    type: String,
    default: 'rgb',
    validator(v) {
      return ['rgb', 'hex'].includes(v)
    }
  },
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'default',
    validator(v) {
      return ['small', 'default', 'large'].includes(v)
    }
  },
  /**
   * @description 是否显示边框
   */
  showBorder: {
    type: Boolean,
    default: true
  },
  /**
   * @description 前置标签
   */
  addonBefore: {
    type: String
  },
  /**
   * @description 颜色卡片样式
   */
  colorStyle: {
    type: Object
  },
  /**
   * @description 是否禁用确认框
   */
  disableConfirm: {
    type: Boolean,
    default: true
  }
}

export const colorPickerEmits = { 'update:color': color => isString(color), change: color => isObject(color) }

export type ColorPickerProps = ExtractPropTypes<typeof colorPickerProps>
export type ColorPickerEmits = typeof colorPickerEmits
