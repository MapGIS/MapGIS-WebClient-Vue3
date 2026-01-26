import { isArray, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { LayerQueryOptions } from '../feature-query/types'

export const attributeFilterProps = {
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
   * @description 过滤表达式
   */
  filterExpression: {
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
  }
}

export const attributeFilterEmits = {
  'update:filterExpression': filterExpression => isString(filterExpression),
  submit: (filterExpression, featureIds) => isString(filterExpression) && isArray(featureIds),
  reset: (filterExpression, featureIds) => isString(filterExpression) && isArray(featureIds)
}

export type AttributeFilterProps = ExtractPropTypes<typeof attributeFilterProps>
export type AttributeFilterEmits = typeof attributeFilterEmits
