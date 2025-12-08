import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const attributeStatisticsProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerId: {
    type: String
  },
  /**
   * @description 子图层ID
   * @type String
   */
  sublayerId: {
    type: String
  },
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object
  },
  /**
   * @description 分组字段
   * @type String
   */
  groupField: {
    type: String
  },
  /**
   * @description 分组模式，unique：一值一类；range：分段分类
   * @type String
   */
  groupMode: {
    type: String,
    validator(v) {
      return ['unique', 'range'].includes(v)
    }
  },
  /**
   * @description 分组模式为分段分类时的分段数量
   * @type Number
   */
  rangeNum: {
    type: Number,
    default: 5
  },
  /**
   * @description 统计字段
   * @type Array
   */
  statisticsFields: {
    type: Array,
    default: () => []
  },
  /**
   * @description 统计方式，同zondy.enum.StatisticType
   * @type String
   */
  statisticsType: {
    type: String
  },
  /**
   * @description 统计字段在图表上的颜色区间
   * @type Object
   */
  statisticsFieldColorRange: {
    type: Array,
    default: () => ['#ff0000', '#0000ff']
  }
}

export const attributeStatisticsEmits = {
  layerChange: () => true
}

export type AttributeStatisticsProps = ExtractPropTypes<typeof attributeStatisticsProps>
export type AttributeStatisticsEmits = typeof attributeStatisticsEmits
