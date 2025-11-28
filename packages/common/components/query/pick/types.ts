import { isArray, isBoolean, isNil, isNumber, isObject, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { defaultQueryResult, defaultQueryShowStyle } from '../feature-query/types'
import type { QueryLayerParams, QueryOtherOptions, QueryResultParams } from '../feature-query/types'

export interface PickLayerId {
  layerId: string
  sublayerIds?: string[]
}

export interface DisplayOption {
  id?: string
  key?: string
  title?: string
  graphic?: any
  layer?: any
  attributes?: any
  showAttributeTable?: boolean
  showZoomIn?: boolean
  isLeaf?: boolean
}

export const pickProps = {
  /**
   * @description 是否开启拾取
   */
  enablePick: {
    type: Boolean,
    default: true
  },
  /**
   * @description 开启拾取的图层列表
   */
  enablePickLayers: {
    type: Array as PropType<Layer[]>,
    default: () => []
  },
  /**
   * @description 开启拾取的图层id列表
   */
  enbalePickLayerIds: {
    type: Array as PropType<PickLayerId[]>,
    default: () => []
  },

  /**
   * @description 查询的几何缓冲的距离
   */
  bufferDistance: {
    type: Number,
    default: 1
  },
  /**
   * 像素、厘米、米、千米，默认为像素 pixel|centimeter|meter|kilometer
   */
  bufferUnit: {
    type: String,
    default: 'pixel'
  },
  /**
   * @description 是否开启拾取高亮效果
   */
  showPickHighlight: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否开启拾取气泡框
   */
  showPickPopup: {
    type: Boolean,
    default: true
  },
  /**
   * @description 拾取显示样式
   */
  pickShowStyle: {
    type: Object,
    default: () => {
      return {
        ...defaultQueryShowStyle
      }
    }
  },
  /**
   * @description 属性表查询结果控制参数
   */
  queryResult: {
    type: Object as PropType<QueryResultParams>,
    default: () => ({
      ...defaultQueryResult
    })
  }
}

export const pickEmits = {
  // 地图视图上可进行拾取的图层列表
  pickLayers: val => isArray(val),
  // 拾取信息
  pickInfo: ({ displayOptions, displayOptionsTree }) => isArray(displayOptions) && isArray(displayOptionsTree),
  // 打开弹窗前
  beforePopupOpen: ({ displayOptions, popupOptions: { component, anchor, nameWidth, valueWidth, prevent } }) =>
    isArray(displayOptions) &&
    (isObject(component) || isString(component) || isNil(component)) &&
    isString(anchor) &&
    isNumber(nameWidth) &&
    isNumber(valueWidth) &&
    isBoolean(prevent),
  // 关闭弹窗后
  afterPopupClosed: () => true,
  // 属性表查询参数变化
  queryParamsChange: ({ queryLayers, options }: { queryLayers: QueryLayerParams[]; options: QueryOtherOptions }) =>
    isArray(queryLayers) && isObject(options)
}

export type PickProps = ExtractPropTypes<typeof pickProps>
export type PickEmits = typeof pickEmits
