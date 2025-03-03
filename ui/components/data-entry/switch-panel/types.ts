import { isBoolean } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const switchPanelProps = {
  size: {
    type: String,
    default: 'default',
    validator: v => ['default', 'small'].includes(v)
  },
  label: {
    type: String,
    default: '标题'
  },
  showLabel: {
    type: Boolean,
    default: true
  },
  checked: {
    type: Boolean,
    default: false
  },
  isTitleBold: {
    type: Boolean,
    default: true
  },
  hasTopMargin: {
    type: Boolean,
    default: false
  },
  hasBottomMargin: {
    type: Boolean,
    default: false
  },
  layout: {
    type: String,
    default: 'vertical',
    validator: v => ['horizontal', 'vertical', 'inline'].includes(v)
  },
  labelCol: {
    type: Object,
    default: () => {
      return { span: 7 }
    }
  },
  wrapperCol: {
    type: Object,
    default: () => {
      return { span: 17 }
    }
  },
  colon: {
    type: Boolean,
    default: false
  },
  height: {
    type: String,
    default: 'fit-content'
  }
}

export const switchPanelEmits = {
  'update:checked': (checked: boolean) => isBoolean(checked),
  change: ({ checked, e }: { checked: boolean; e: Event }) => isBoolean(checked) && e instanceof Event
}

export type SwitchPanelProps = ExtractPropTypes<typeof switchPanelProps>
export type SwitchPanelEmits = typeof switchPanelEmits
