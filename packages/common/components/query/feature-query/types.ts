import { isArray, isObject, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import { zondy } from '@mapgis/webclient-common'

const { SymbolType } = zondy.enum

export const defaultQueryAttributeTableExpandedStyle = 'position: absolute; width: 100%; height: 50%;'
export const defaultQueryAttributeTableCollapsedStyle = 'position: absolute; width: 100%; height: 0;z-index: 1200;'

export const defaultQueryResult = {
  inAttributeTable: true,
  style: defaultQueryAttributeTableExpandedStyle,
  position: 'bottom-center'
}

export const defaultQueryDrawStyle = {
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

// 默认的查询结果显示样式
export const defaultQueryShowStyle = {
  // 显示模式，可取值markerHighlight：标注高亮模式、featureHighlight：要素高亮模式
  showMode: 'markerHighlight',
  // 标注样式，用于标注高亮模式
  markerStyle: {
    // 默认图标，为空时使用内置的默认图标
    defaultImage: '',
    // 高亮图标，为空时使用内置的高亮图标
    highlightImage: '',
    // 图标宽度，为0时自动计算实际宽度
    width: 0,
    // 图标高度，为0时自动计算实际高度
    height: 0
  },
  // 弹窗样式
  popupStyle: {
    // 弹窗组件，可为Component类型或string类型，为null时使用内置的弹窗组件
    component: null,
    // 弹窗锚点，可取值如下：'top-left' | 'top-center' | 'top-right' | 'center-center' | 'center-left' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
    // 默认为bottom-center
    anchor: 'bottom-center',
    // 弹窗展示的属性名宽度，单位像素
    nameWidth: 100,
    // 弹窗展示的属性值宽度，单位像素
    valueWidth: 140
  },
  // 要素样式，仅仅用于要素高亮模式下的要素默认样式
  featureStyle: {
    // 标记，用于点图形
    marker: {
      type: SymbolType.simpleMarker,
      // 颜色
      color: 'rgba(24, 144, 255, 0.6)',
      // 大小
      size: 10,
      // 轮廓
      outline: {
        // 颜色
        color: 'rgba(24, 144, 255, 1)',
        // 宽度
        width: 2
      }
    },
    // 线，用于线图形
    line: {
      type: SymbolType.simpleLine,
      // 颜色
      color: 'rgba(24, 144, 255, 1)',
      // 宽度
      width: 3
    },
    // 填充，用于圆、矩形和多边形图形
    fill: {
      type: SymbolType.simpleFill,
      // 填充颜色
      color: 'rgba(24, 144, 255, 0.6)',
      // 轮廓
      outline: {
        // 颜色
        color: 'rgba(24, 144, 255, 1)',
        // 宽度
        width: 2
      }
    }
  },
  // 要素高亮样式，应用于标注高亮模式和要素高亮模式下的要素高亮
  highlightFeatureStyle: {
    // 标记，用于点图形
    marker: {
      type: SymbolType.simpleMarker,
      // 颜色
      color: 'rgba(1, 255, 255, 0.6)',
      // 大小
      size: 10,
      // 轮廓
      outline: {
        // 颜色
        color: 'rgba(1, 255, 255, 1)',
        // 宽度
        width: 2
      }
    },
    // 线，用于线图形
    line: {
      type: SymbolType.simpleLine,
      // 颜色
      color: 'rgba(1, 255, 255, 1)',
      // 宽度
      width: 3
    },
    // 填充，用于圆、矩形和多边形图形
    fill: {
      type: SymbolType.simpleFill,
      // 填充颜色
      color: 'rgba(1, 255, 255, 0.6)',
      // 轮廓
      outline: {
        // 颜色
        color: 'rgba(1, 255, 255, 1)',
        // 宽度
        width: 2
      }
    }
  }
}

export interface QueryItem {
  id: string
  label?: string
  icon?: string
  action?: Function
}

export interface LayerQueryOptions {
  geometry?: object // 查询几何，存在则采用该参数，不存在则采用公共的查询几何
  distance?: number // 查询距离，对点查询和线查询有效
  attributeFilter?: string // 属性过滤条件
  fieldList?: string[] // 返回的字段列表
  featureIds?: number[] // 要素id列表
}

export interface QueryLayerParams extends LayerQueryOptions {
  layer: object // layer对象
  sublayers?: QueryLayerParams[] // 查询子图层列表
}

export interface QueryOtherOptions {}

export interface QueryResultParams {
  inAttributeTable: boolean // 是否显示查询结果在属性表中，默认是true
  style: string // 属性表样式，默认是'position: absolute; width: 100%; height: 50%;'
  position:
    | 'top-right'
    | 'top-left'
    | 'top-center'
    | 'center-right'
    | 'center-left'
    | 'center-center'
    | 'bottom-right'
    | 'bottom-left'
    | 'bottom-center' // 属性表位置，默认是'bottom-center'
  customAttributeTableMaxHeight: ({ viewContainerElement, tableContainerElement, tableElement }) => number // 自定义属性表最大高度
}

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
  queryDrawStyle: {
    type: Object,
    default: () => {
      return {
        ...defaultQueryDrawStyle
      }
    }
  },
  /**
   * @description 显示样式
   */
  queryShowStyle: {
    type: Object,
    default: () => {
      return {
        ...defaultQueryShowStyle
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
  },
  /**
   * @description 查询结果参数
   */
  queryResult: {
    type: Object as PropType<QueryResultParams>,
    default: () => ({
      ...defaultQueryResult
    })
  }
}

export const featureQueryEmits = {
  // 查询功能项变化，扩展查询可能会基于这个增加特定的配置
  itemChange: (itemId: string, item: QueryItem) => isString(itemId) && isObject(item),
  // 查询参数变化
  queryParamsChange: ({
    queryLayers,
    geometry,
    options
  }: {
    queryLayers: QueryLayerParams[]
    geometry
    options: QueryOtherOptions
  }) => isArray(queryLayers) && isObject(geometry) && isObject(options),
  // 抛出清除事件，点击清除按钮，需要同步清除扩展查询绘制内容
  clear: () => true
}

export type FeatureQueryProps = ExtractPropTypes<typeof featureQueryProps>
export type FeatureQueryEmits = typeof featureQueryEmits
