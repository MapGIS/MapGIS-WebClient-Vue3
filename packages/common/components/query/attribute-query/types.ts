import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { LayerQueryOptions, QueryLayerParams, QueryOtherOptions, QueryResultParams } from '../feature-query/types'
import { defaultQueryResult, defaultQueryShowStyle } from '../feature-query/types'

export const attributeQueryProps = {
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
   * @description 属性过滤条件
   */
  attributeFilter: {
    type: String,
    default: ''
  },
  /**
   * @description 是否显示属性过滤查询方式
   */
  showAttributeSearchType: {
    type: Boolean,
    default: false
  },
  /**
   * @description 要素id过滤条件
   */
  featureIds: {
    type: Array as PropType<number[]>,
    default: () => []
  },
  /**
   * @description 查询参数
   */
  layerQueryOptions: {
    type: Object as PropType<LayerQueryOptions>
  },
  /**
   * @description 返回的字段列表
   */
  fieldList: {
    type: Array as PropType<string[]>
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
   * @description 查询结果参数
   */
  queryResult: {
    type: Object as PropType<QueryResultParams>,
    default: () => ({
      ...defaultQueryResult
    })
  }
}

export const attributeQueryEmits = {
  // 查询参数变化
  queryParamsChange: ({ queryLayer, options }: { queryLayer: QueryLayerParams; options: QueryOtherOptions }) =>
    isObject(queryLayer) && isObject(options)
}

export type AttributeQueryProps = ExtractPropTypes<typeof attributeQueryProps>
export type AttributeQueryEmits = typeof attributeQueryEmits
