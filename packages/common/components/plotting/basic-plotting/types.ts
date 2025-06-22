import { isBoolean, isString, isNil } from '@mapgis/webclient-vue3-ui-utils'
import {
  SimpleMarkerSymbol,
  SimpleLineSymbol,
  SimpleFillSymbol,
  TextSymbol,
  Color,
  zondy,
  SketchStyle
} from '@mapgis/webclient-common'
import type { PropType, ExtractPropTypes } from 'vue'

const { SymbolType } = zondy.enum

const simpleFillSymbol = new SimpleFillSymbol({
  color: new Color(24, 144, 255, 0.3),
  outline: new SimpleLineSymbol({
    color: new Color(24, 144, 255, 1),
    width: 2
  })
})

const fillSymbolOptions = [
  {
    label: '简单面符号',
    value: SymbolType.simpleFill,
    selectOptions: []
  }
]

export enum DrawTypeEnum {
  Point,
  PolyLine,
  Rectangle,
  Polygon,
  Circle
}

export enum FeatureEnum {
  Point = 'Point',
  Line = 'LineString',
  Circle = 'Circle',
  Rectangle = 'Extent',
  Polygon = 'Polygon',
  Text = 'text'
}

export interface FeatureAttribute {
  type: string
  icon: string
}

export const featureMap: Record<FeatureEnum, FeatureAttribute> = {
  [FeatureEnum.Point]: {
    type: '点',
    icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M511.998 327.419c-101.94 0-184.576 82.642-184.576 184.577s82.642 184.582 184.576 184.582c101.946 0 184.581-82.647 184.581-184.582 0-101.942-82.635-184.577-184.581-184.577z"/></svg>'
  },
  [FeatureEnum.Line]: {
    type: '线',
    icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M883.2 238.933c-53.333 0-98.133 44.8-98.133 98.134 0 19.2 6.4 36.266 14.933 51.2L680.533 507.733c-14.933-10.666-32-14.933-51.2-14.933-27.733 0-53.333 12.8-70.4 29.867l-87.466-51.2v-8.534c0-53.333-44.8-98.133-98.134-98.133s-96 44.8-96 98.133c0 14.934 4.267 27.734 8.534 40.534L192 608c-14.933-8.533-29.867-12.8-46.933-12.8-53.334 0-98.134 44.8-98.134 98.133s44.8 96 98.134 96 98.133-44.8 98.133-98.133c0-21.333-6.4-40.533-19.2-57.6l87.467-96c17.066 14.933 38.4 23.467 61.866 23.467 36.267 0 66.134-19.2 83.2-49.067l78.934 46.933c-4.267 10.667-6.4 19.2-6.4 29.867 0 53.333 44.8 98.133 98.133 98.133s98.133-44.8 98.133-98.133c0-19.2-6.4-36.267-14.933-51.2l119.467-119.467c14.933 10.667 32 14.934 51.2 14.934 53.333 0 98.133-44.8 98.133-98.134s-42.667-96-96-96z"/></svg>'
  },
  [FeatureEnum.Circle]: {
    type: '圆',
    icon: '<svg class="icon" viewBox="0 0 1151 1024" xmlns="http://www.w3.org/2000/svg" width="143.875" height="128"><defs><style/></defs><path d="M511.977 1024a511.977 511.977 0 1 1 503.018-607.973h72.957v191.991h-72.957A512.17 512.17 0 0 1 511.977 1024zm511.978-543.976h-95.996v63.997h95.996v-63.997zM863.962 608.018v-63.997l-296.563.064a63.997 63.997 0 1 1 0-64.06h296.563v-63.998h85.692a447.98 447.98 0 1 0 0 191.991h-85.692z"/></svg>'
  },
  [FeatureEnum.Rectangle]: {
    type: '矩形',
    icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M256 864a96 96 0 1 1-96-96V256a96 96 0 1 1 96-96h512a96 96 0 1 1 96 96v512a96 96 0 1 1-96 96H256zm-24.448-64h560.896a96.64 96.64 0 0 1 7.552-7.552V231.552a96.64 96.64 0 0 1-7.552-7.552H231.552a96.64 96.64 0 0 1-7.552 7.552v560.896c2.624 2.368 5.12 4.928 7.552 7.552z"/></svg>'
  },
  [FeatureEnum.Polygon]: {
    type: '多边形',
    icon: '<svg class="icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><style/></defs><path d="M429.15 14.897c-45.775 0-82.85 37.076-82.85 82.85v2.61L136.562 232.38a83.223 83.223 0 0 0-38.815-10.357c-45.775 0-82.85 37.076-82.85 82.85 0 30.573 16.652 56.795 41.425 71.21v478.918c-24.773 14.416-41.426 40.597-41.426 71.21 0 45.775 37.076 82.85 82.85 82.85 30.573 0 56.795-16.653 71.21-41.425H689.3c14.416 24.772 40.597 41.425 71.21 41.425 45.775 0 82.85-37.075 82.85-82.85 0-16.487-4.556-32.353-12.966-45.32l101.036-203.19a83.058 83.058 0 0 0 10.357-164.417l-78.957-236.87c13.09-14.747 21.997-33.222 21.997-54.39 0-45.775-37.076-82.851-82.85-82.851-21.21 0-39.644 8.906-54.392 21.997L510.757 80.93a83.348 83.348 0 0 0-81.607-66.033zm54.39 144.989l236.87 77.672c6.338 33.347 32.726 59.694 66.032 66.032L865.4 539.175a82.436 82.436 0 0 0-21.997 55.675c0 17.15 5.344 33.348 14.25 46.604l-102.28 201.948a82.353 82.353 0 0 0-66.032 41.425H169a82.063 82.063 0 0 0-29.826-29.785V376.125c24.772-14.416 41.425-40.596 41.425-71.21v-2.61l209.736-132.022c11.6 6.131 24.731 10.357 38.816 10.357 20.878 0 39.768-7.913 54.39-20.713z"/></svg>'
  },
  [FeatureEnum.Text]: {
    type: '文字',
    icon: '<svg t="1749546458259" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1497" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200"><path d="M853.333333 138.666667H170.666667c-17.066667 0-32 14.933333-32 32v128c0 17.066667 14.933333 32 32 32s32-14.933333 32-32V202.666667h277.333333v618.666666H384c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32h256c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32h-96v-618.666666h277.333333V298.666667c0 17.066667 14.933333 32 32 32s32-14.933333 32-32V170.666667c0-17.066667-14.933333-32-32-32z" fill="currentColor" p-id="1498"/></svg>'
  }
}

export const symbolDefaultMap: Record<FeatureEnum, any> = {
  [FeatureEnum.Point]: {
    sketchType: 'vertexStyle',
    symbol: new SimpleMarkerSymbol({
      color: new Color(24, 144, 255, 1),
      size: 10,
      outline: new SimpleLineSymbol({
        color: new Color(255, 255, 255, 1),
        width: 1
      })
    })
  },
  [FeatureEnum.Line]: {
    sketchType: 'lineStyle',
    symbol: new SimpleLineSymbol({
      color: new Color(24, 144, 255, 1),
      width: 3
    })
  },
  [FeatureEnum.Circle]: {
    sketchType: 'fillStyle',
    symbol: simpleFillSymbol
  },
  [FeatureEnum.Rectangle]: {
    sketchType: 'fillStyle',
    symbol: simpleFillSymbol
  },
  [FeatureEnum.Polygon]: {
    sketchType: 'fillStyle',
    symbol: simpleFillSymbol
  },
  [FeatureEnum.Text]: {
    sketchType: 'textStyle',
    symbol: new TextSymbol({
      // 字体颜色
      color: new Color(24, 144, 255, 1),
      // 字体内容，如果是服务端数据，可不填
      text: '默认文字',
      // 字体样式
      font: {
        // 字体
        family: '微软雅黑',
        // 文字大小，单位像素
        size: 20,
        // 文字是否为斜体，正常模式
        style: 'normal',
        // 文字粗细
        weight: 'normal'
      }
    })
  }
}

export const symbolSelectMap: Record<FeatureEnum, any> = {
  [FeatureEnum.Point]: [
    {
      label: '简单点符号',
      value: SymbolType.simpleMarker,
      selectOptions: []
    }
  ],
  [FeatureEnum.Line]: [
    {
      label: '简单线符号',
      value: SymbolType.simpleLine,
      selectOptions: []
    }
  ],
  [FeatureEnum.Circle]: fillSymbolOptions,
  [FeatureEnum.Rectangle]: fillSymbolOptions,
  [FeatureEnum.Polygon]: fillSymbolOptions,
  [FeatureEnum.Text]: [
    {
      label: '简单文字符号',
      value: SymbolType.text,
      selectOptions: []
    },
    {
      label: 'Mapgis文字符号',
      value: SymbolType.mapgisText,
      selectOptions: []
    }
  ]
}

export const symbolShapeMap = {
  [SymbolType.simpleMarker]: ['circle', 'square', 'diamond', 'triangle', 'cross', 'x'],
  [SymbolType.simpleLine]: [
    'solid',
    'dash',
    'dot',
    'short_dot',
    'dash_dot',
    'long_dash',
    'long_dash_dot',
    'long_dash_dot_dot',
    'short_dash',
    'short_dash_dot',
    'short_dash_dot_dot'
  ],
  [SymbolType.simpleFill]: [
    'none',
    'solid',
    'forward-diagonal',
    'backward-diagonal',
    'cross',
    'diagonal-cross',
    'horizontal',
    'vertical'
  ],
  [SymbolType.text]: ['简单文字符号']
}

interface DrawItem {
  id: FeatureEnum
  label: string
  icon: string
  action: Function
}

interface SnapOption {
  isSnapVertexCoincident?: Boolean
  isSnapVertexInLine?: Boolean
  isSnapParallel?: Boolean
  isSnapPerpendicular?: Boolean
  snapSketchGeometry?: Boolean
}

export const basicPlottingProps = {
  /**
   * @description 绘制项列表，包含支持的绘制方式，图标
   */
  drawItems: {
    type: Array as PropType<DrawItem[]>
  },
  /**
   * @description 默认绘制样式
   */
  drawStyle: {
    type: SketchStyle,
    default: new SketchStyle({
      vertexStyle: symbolDefaultMap[FeatureEnum.Point].symbol,
      lineStyle: symbolDefaultMap[FeatureEnum.Line].symbol,
      fillStyle: symbolDefaultMap[FeatureEnum.Polygon].symbol,
      textStyle: symbolDefaultMap[FeatureEnum.Text].symbol
    })
  },
  /**
   * @description 草图编辑捕捉配置项
   */
  snapOption: {
    type: Object as PropType<SnapOption>,
    default: {
      //是否自动捕捉顶点重合
      isSnapVertexCoincident: false,
      // 是否自动捕捉线上的点
      isSnapVertexInLine: false,
      // 是否自动捕捉平行线
      isSnapParallel: false,
      // 是否自动捕捉垂线垂点
      isSnapPerpendicular: false,
      // 是否捕捉正在绘制的图形的边界
      snapSketchGeometry: false
    }
  }
}

export const basicPlottingEmits = {}

export type BasicPlottingProps = ExtractPropTypes<typeof basicPlottingProps>
export type BasicPlottingEmits = typeof basicPlottingEmits

export const basicPlottingEditProps = {
  /**
   * @description 当前要编辑的要素
   */
  feature: {
    type: Object,
    default: () => {}
  },
  /**
   * @description 当前草图编辑器的符号样式
   */
  sketchSymbol: {
    type: Object,
    default: () => {}
  }
}

export const basicPlottingEditEmits = {
  goBack: (isEdit: boolean) => isBoolean(isEdit),
  changeFeatureName: (featureName: string) => isString(featureName),
  symbolChange: ({ symbol, featureType }) => {
    void symbol
    return isString(featureType) || isNil(featureType)
  }
}

export type BasicPlottingEditProps = ExtractPropTypes<typeof basicPlottingEditProps>
export type BasicPlottingEditEmits = typeof basicPlottingEditEmits

export const basicPlottingSymbolProps = {
  /**
   * @description 是否显示符号样式选择组件
   */
  showSelectSymbol: {
    type: Boolean,
    default: false
  },
  /**
   * @description 当前草图编辑器的符号样式
   */
  sketchSymbol: {
    type: Object,
    default: () => {}
  },
  /**
   * @description 当前选中的绘制项
   */
  activeId: {
    type: String,
    default: ''
  }
}

export const basicPlottingSymbolEmits = {
  openEdit: () => true,
  toggleShow: (isShow: boolean) => isBoolean(isShow),
  selectSymbol: (style: string) => isString(style)
}

export type BasicPlottingSymbolProps = ExtractPropTypes<typeof basicPlottingSymbolProps>
export type BasicPlottingSymbolEmits = typeof basicPlottingSymbolEmits
