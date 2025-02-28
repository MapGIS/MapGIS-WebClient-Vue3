import { definePropType, isArray } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type ClassificationItem = {
  min?: number
  max?: number
  unique?: number | string
  config: string
}

export const classificationSettingProps = {
  // [{ min: 0, max: 2, config: 'rgba(244, 67, 54, 0.5)' }...]
  items: {
    type: definePropType<ClassificationItem[] | string[]>(Array)
  },
  valueLabel: {
    type: String,
    default: '范围'
  },
  configLabel: {
    type: String,
    default: '值'
  },
  uniqueValue: {
    type: Boolean,
    default: false
  },
  showValue: {
    type: Boolean,
    default: true
  }
}

export const classificationSettingEmits = {
  'update:items': value => isArray(value),
  change: value => isArray(value)
}

export type ClassificationSettingProps = ExtractPropTypes<typeof classificationSettingProps>
export type ClassificationSettingEmits = typeof classificationSettingEmits
