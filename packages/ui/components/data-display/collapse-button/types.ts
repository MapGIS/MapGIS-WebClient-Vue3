import { isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const collapseButtonProps = {
  /**
   * @description 折叠方向，位于被折叠区域的位置
   */
  direction: {
    type: String,
    validator(value) {
      return ['left', 'right', 'top', 'bottom'].includes(value)
    },
    default: 'right'
  },
  /**
   * @description 折叠状态
   */
  collapsed: {
    type: Boolean,
    default: false
  },
  /**
   * @description 层叠顺序
   */
  zIndex: {
    type: Number,
    default: 1
  },
  /**
   * @description 幽灵属性，使按钮背景透明，当hover时显示背景色
   */
  ghost: {
    type: Boolean,
    default: false
  }
}

export const collapseButtonEmits = {
  'update:collapsed': (collapsed: boolean) => isBoolean(collapsed),
  change: (collapsed: boolean) => isBoolean(collapsed)
}

export type CollapseButtonProps = ExtractPropTypes<typeof collapseButtonProps>
export type CollapseButtonEmits = typeof collapseButtonEmits
