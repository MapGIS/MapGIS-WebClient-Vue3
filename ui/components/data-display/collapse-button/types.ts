import { isBoolean } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const collapseButtonProps = {
  direction: {
    type: String,
    validator(value) {
      return ['left', 'right', 'top', 'bottom'].includes(value)
    },
    default: 'right'
  },
  collapsed: {
    type: Boolean,
    default: false
  },
  zIndex: {
    type: Number,
    default: 1
  }
}

export const collapseButtonEmits = {
  'update:collapsed': (collapsed: boolean) => isBoolean(collapsed),
  change: (collapsed: boolean) => isBoolean(collapsed)
}

export type CollapseButtonProps = ExtractPropTypes<typeof collapseButtonProps>
export type CollapseButtonEmits = typeof collapseButtonEmits
