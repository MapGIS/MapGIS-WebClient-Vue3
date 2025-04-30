import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const elevationProfileProps = {
  /**
   * @description 数据类型，0：代表地形；1、代表地形和模型兼容
   */
  dataType: {
    type: Number,
    default: 1
  },
  /**
   * @description 采样精度（采样间隔，平面距离，单位米，模型推荐为 0.2，地形推荐为 2）
   */
  samplePrecision: {
    type: Number,
    default: 2
  },
  /**
   * @description 剖面线颜色
   */
  polylineGroundColor: {
    type: String,
    default: 'rgba(255,0,0,1.0)'
  },
  /**
   * @description 是否显示垂直剖面
   */
  showPolygon: {
    type: Boolean,
    default: true
  },
  /**
   * @description 垂直剖面高度，相较于最大地形高程或最大模型高度
   */
  polygonHeight: {
    type: Number,
    default: 50
  },
  /**
   * @description 垂直剖面颜色
   */
  polygonColor: {
    type: String,
    default: 'rgba(0,0,255,0.5)'
  },
  /**
   * @description 交互点颜色（不显示垂直剖面的时候生效）
   */
  interactivePointColor: {
    type: String,
    default: 'rgba(0,255,0,1.0)'
  },
  /**
   * @description 交互线颜色（显示垂直剖面的时候生效）
   */
  interactivePolylineColor: {
    type: String,
    default: 'rgba(0,255,0,1.0)'
  },
  /**
   * @description 剖面信息2D图表容器ID
   */
  chartContainerId: {
    type: String,
    default: ''
  },
  /**
   * @description 2D图表显示样式
   */
  chartOptions: {
    type: Object
  },
  /**
   * @description 是否显示高精度采样，是否对场景进行最精细的高程采样，默认为false，
   * 仅对当前场景深度进行采样，当值为true时，要求采样区域的模型缓存的叶子结点的数据不能全为空
   */
  sampleSceneMostDetail: {
    type: Boolean,
    default: false
  }
}

export const elevationProfileEmits = {}

export type ElevationProfileProps = ExtractPropTypes<typeof elevationProfileProps>
export type ElevationProfileEmits = typeof elevationProfileEmits
