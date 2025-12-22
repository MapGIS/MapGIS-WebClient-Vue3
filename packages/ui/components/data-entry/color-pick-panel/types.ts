import { isString, isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const colorPickPanelProps = {
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'default',
    validator: v => ['small', 'default', 'large'].includes(v)
  },
  /**
   * @description 	标题
   */
  label: {
    type: String,
    default: ''
  },
  /**
   * @description 颜色
   */
  color: {
    type: String,
    default: 'rgb(255,255,102)'
  },
  /**
   * @description 是否显示颜色文本
   */
  showColorText: {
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
   * @description 是否禁用透明度
   */
  disableAlpha: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否禁用确认框
   */
  disableConfirm: {
    type: Boolean,
    default: true
  },
  /**
   * @description 标签栅格占位格数
   */
  labelCol: {
    type: Number,
    default: 6
  },
  /**
   * @description 控件栅格占位格数
   */
  wrapperCol: {
    type: Number,
    default: 18
  },
  /**
   * @description 颜色卡片样式
   */
  colorStyle: {
    type: Object
  }
}

export const colorPickPanelEmits = { 'update:color': color => isString(color), change: color => isObject(color) }

export type ColorPickPanelProps = ExtractPropTypes<typeof colorPickPanelProps>
export type ColorPickPanelEmits = typeof colorPickPanelEmits
