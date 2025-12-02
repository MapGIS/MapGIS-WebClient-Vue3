import { isArray, isBoolean, isNil, isNumber, isObject, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import { defaultQueryResult, defaultQueryShowStyle } from '../feature-query/types'
import type { QueryLayerParams, QueryOtherOptions, QueryResultParams } from '../feature-query/types'

export interface PickLayerId {
  layerId: string
  sublayerIds?: string[]
}

export interface PickedFeatureOption {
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
   * @description 拾取的图层列表，默认拾取所有支持的图层，监听属性，pickLayers和pickLayerIds同时存在时优先使用pickLayers
   */
  pickLayers: {
    type: Array as PropType<Layer[]>
  },
  /**
   * @description 拾取的图层ID列表，默认拾取所有支持的图层，监听属性
   */
  pickLayerIds: {
    type: Array as PropType<PickLayerId[]>
  },

  /**
   * @description 缓冲距离
   */
  bufferDistance: {
    type: Number,
    default: 1
  },
  /**
   * 缓冲单位，可取值为像素、厘米、米、千米，默认为像素
   */
  bufferUnit: {
    type: String,
    default: 'pixel',
    validator: v => ['pixel', 'centimeter', 'meter', 'kilometer'].includes(v)
  },
  /**
   * @description 是否开启拾取高亮效果
   */
  enableHighlight: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示拾取气泡框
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
   * @description 属性表查询结果参数
   */
  queryResult: {
    type: Object as PropType<QueryResultParams>,
    default: () => ({
      ...defaultQueryResult
    })
  }
}

export const pickEmits = {
  // 可拾取的图层列表
  pickLayers: val => isArray(val),
  // 拾取到的要素信息
  pickedFeatures: ({ pickedFeatures, pickedFeaturesTree }) => isArray(pickedFeatures) && isArray(pickedFeaturesTree),
  // 打开弹窗前
  beforePopupOpen: ({ pickedFeatures, popupOptions: { component, anchor, nameWidth, valueWidth, prevent } }) =>
    isArray(pickedFeatures) &&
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
