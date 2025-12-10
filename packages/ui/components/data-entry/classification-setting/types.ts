import { definePropType, isArray } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type ClassificationItem = {
  min?: number
  max?: number
  unique?: number | string
  config: any
}

export const classificationSettingProps = {
  /**
   * @description 分类列表，形如：[{min, max, config}]、[{unique, config}]或['config1', 'config2', 'config3']
   */
  items: {
    type: definePropType<ClassificationItem[] | any[]>(Array)
  },
  /**
   * @description 值项标签，即{min, max}或{unique}对应的名称
   */
  valueLabel: {
    type: String,
    default: ''
  },
  /**
   * @description 配置项标签，即{config}或item元素对应的名称
   */
  configLabel: {
    type: String,
    default: ''
  },
  /**
   * @description 是否是唯一值，默认false
   */
  uniqueValue: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示值，默认true
   */
  showValue: {
    type: Boolean,
    default: true
  },
  /**
   * @description 当是唯一值时的最小分类数
   */
  minUniqueItemCount: {
    type: Number,
    default: 1
  },
  /**
   * @description 当是范围值时的最小分类数
   */
  minRangeItemCount: {
    type: Number,
    default: 1
  },
  /**
   * @description 是否值项只读，默认false
   */
  valueReadonly: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否允许调整唯一值时的分类数
   */
  uniqueItemCountEditable: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否允许调整范围值时的分类数
   */
  rangeItemCountEditable: {
    type: Boolean,
    default: true
  },
  /**
   * @description 配置列宽度
   */
  configColumnWidth: {
    type: [String, Number],
    default: null
  }
}

export const classificationSettingEmits = {
  'update:items': value => isArray(value),
  change: value => isArray(value)
}

export type ClassificationSettingProps = ExtractPropTypes<typeof classificationSettingProps>
export type ClassificationSettingEmits = typeof classificationSettingEmits
