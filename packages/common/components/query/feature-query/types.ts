import { isArray, isObject, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface QueryItem {
  id: string
  label?: string
  icon?: string
  action?: Function
}

export interface QueryLayerParams {
  layer: object // layer对象
  geometry?: object // 查询几何，存在则采用该参数，不存在则采用公共的查询几何
  distance?: number // 查询距离，对点查询和线查询有效
  attributeFilter?: string // 属性过滤条件
  maxRecordCount?: number // 返回的最大记录数
  fieldList?: string[] // 返回的字段列表
  sublayers?: QueryLayerParams[] // 查询子图层列表
}

export interface QueryOtherOptions {}

export const featureQueryProps = {
  /**
   * @description 查询功能项列表
   */
  queryItems: {
    type: Array as PropType<QueryItem[]>
  },
  /**
   * @description 查询图层选择模式，all：查询全部图层；selected：查询选择图层
   */
  queryLayerSelectMode: {
    type: String,
    default: 'all',
    validator: v => ['all', 'selected'].includes(v)
  },
  /**
   * @description 要查询的图层列表，如果为空，则允许用户选择要查询的图层列表
   */
  queryLayers: {
    type: Array as PropType<QueryLayerParams[]>
  },
  /**
   * @description 查询几何
   */
  geometry: {
    type: Object
  },
  /**
   * @description 是否显示查询区域
   */
  geometryVisible: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否开启连续绘制
   */
  continueDrawing: {
    type: Boolean,
    default: true
  },
  /**
   * @description 绘制样式
   */
  style: {
    type: Object,
    default: () => {
      return {
        // 点、线、区颜色
        pointColor: 'rgba(24, 144, 255, 1)',
        // 点大小
        pointSize: 10,
        // 线颜色
        lineColor: 'rgba(24, 144, 255, 1)',
        // 线宽度
        lineWidth: 2,
        // 面填充颜色
        fillColor: 'rgba(24, 144, 255, 0.3)'
      }
    }
  },
  /**
   * @description 缓冲距离，当查询类型为点和线时有效
   */
  bufferDistance: {
    type: Number,
    default: 5
  },
  /**
   * @description 缓冲单位，当查询类型为点和线时有效，可取值为像素、厘米、米、千米，默认为像素
   */
  bufferUnit: {
    type: String,
    default: 'pixel',
    validator: v => ['pixel', 'centimeter', 'meter', 'kilometer'].includes(v)
  }
}

export const featureQueryEmits = {
  // 查询功能项变化，扩展查询可能会基于这个增加特定的配置
  itemChange: (itemId: string, item: QueryItem) => isString(itemId) && isObject(item),
  // 查询参数变化
  queryParamsChange: (queryLayers: QueryLayerParams[], geometry, options: QueryOtherOptions) =>
    isArray(queryLayers) && isObject(geometry) && isObject(options),
  // 抛出清除事件，点击清除按钮，需要同步清除扩展查询绘制内容
  clear: () => true
}

export type FeatureQueryProps = ExtractPropTypes<typeof featureQueryProps>
export type FeatureQueryEmits = typeof featureQueryEmits
