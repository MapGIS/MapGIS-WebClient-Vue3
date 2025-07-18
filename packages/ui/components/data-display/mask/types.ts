import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const maskProps = {
  /**
   * @description 父级区块的类选择器
   */
  parentDivClass: {
    type: String,
    default: ''
  },
  /**
   * @description 父级区块元素
   */
  parentDivElement: {
    type: HTMLElement
  },
  /**
   * @description	加载状态
   */
  loading: {
    type: Boolean,
    default: false
  },
  /**
   * @description加载文本
   */
  text: {
    type: String,
    default: 'Loading...'
  }
}

export const maskEmits = {}

export type MaskProps = ExtractPropTypes<typeof maskProps>
export type MaskEmits = typeof maskEmits
