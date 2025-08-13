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
   * @description 统计字段在echarts图表上的颜色显示区间
   * @type Object
   */
  statisticsFieldColorRange: {
    type: Array,
    default: () => ['#ff0000', '#0000ff']
  },
  /**
   * @description 初始化分组字段
   * @type String
   */
  initGroupField: {
    type: String
  },
  /**
   * @description 初始化分组模式
   * @type String
   */
  initGroupMode: {
    type: String
  },
  /**
   * @description 初始化分组模式为分类分段时的分段数量
   * @type Number
   */
  initRangeNum: {
    type: Number,
    default: 5
  },
  /**
   * @description 初始化统计字段
   * @type Array
   */
  initStatisticsField: {
    type: Array,
    default: () => []
  },
  /**
   * @description 初始化统计方法
   * @type String
   */
  initStatisticsType: {
    type: String
  }
}

export const attributeStatisticsEmits = {}

export type AttributeStatisticsProps = ExtractPropTypes<typeof attributeStatisticsProps>
export type AttributeStatisticsEmits = typeof attributeStatisticsEmits
