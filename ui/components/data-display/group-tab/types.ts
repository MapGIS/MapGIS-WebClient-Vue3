import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const groupTabProps = {
  title: String,
  tip: String,
  background: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'default',
    validator(val) {
      return ['default', 'large', 'small', 'mini'].includes(val)
    }
  },
  hasTopMargin: {
    type: Boolean,
    default: false
  },
  hasBottomMargin: {
    type: Boolean,
    default: false
  },
  hasLeftMargin: {
    type: Boolean,
    default: false
  },
  hasRightMargin: {
    type: Boolean,
    default: false
  },
  isTitleBold: {
    type: Boolean,
    default: true
  }
}

export const groupTabEmits = {}

export type GroupTabProps = ExtractPropTypes<typeof groupTabProps>
export type GroupTabEmits = typeof groupTabEmits
