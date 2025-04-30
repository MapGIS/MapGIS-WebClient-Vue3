import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const groupTabProps = {
  /**
   * @description 大小
   */
  size: {
    type: String,
    default: 'default',
    validator(val) {
      return ['default', 'large', 'small', 'mini'].includes(val)
    }
  },
  /**
   * @description 标题
   */
  title: String,
  /**
   * @description 提示
   */
  tooltip: String,
  /**
   * @description 是否有背景
   */
  background: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有上边距
   */
  hasTopMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有下边距
   */
  hasBottomMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否有左边距
   */
  hasLeftMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description	是否有右边距
   */
  hasRightMargin: {
    type: Boolean,
    default: false
  },
  /**
   * @description 标题是否加粗
   */
  isTitleBold: {
    type: Boolean,
    default: true
  }
}

export const groupTabEmits = {}

export type GroupTabProps = ExtractPropTypes<typeof groupTabProps>
export type GroupTabEmits = typeof groupTabEmits
