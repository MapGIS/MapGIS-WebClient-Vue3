import { definePropType, isArray } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'
import type { ClassificationItem } from '../classification-setting/types'

export const colorsSettingProps = {
  // [{ min: 0, max: 2, config: 'rgba(244, 67, 54, 0.5)' }...]
  items: {
    type: definePropType<ClassificationItem[] | string[]>(Array)
  },
  valueLabel: {
    type: String,
    default: '范围'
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

export const colorsSettingEmits = { 'update:items': value => isArray(value), change: value => isArray(value) }

export type ColorsSettingProps = ExtractPropTypes<typeof colorsSettingProps>
export type ColorsSettingEmits = typeof colorsSettingEmits
