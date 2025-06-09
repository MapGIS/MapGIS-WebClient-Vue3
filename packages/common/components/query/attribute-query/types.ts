import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { QueryLayerParams, QueryOtherOptions } from '@mapgis/webclient-vue3-common-components'
import type { ExtractPropTypes } from 'vue'

export const attributeQueryProps = {
  /**
   * @description 图层id
   */
  layerId: {
    type: String,
    default: ''
  },
  /**
   * @description 子图层id
   */
  sublayerId: {
    type: String,
    default: ''
  },
  /**
   * @description layer对象
   */
  layer: {
    type: Object,
    default: null
  },
  /**
   * @description 属性过滤条件
   */
  attributeFilter: {
    type: String,
    default: ''
  }
}

export const attributeQueryEmits = {
  // 查询参数变化
  queryParamsChange: (layer: QueryLayerParams, options: QueryOtherOptions) => isObject(layer) && isObject(options)
}

export type AttributeQueryProps = ExtractPropTypes<typeof attributeQueryProps>
export type AttributeQueryEmits = typeof attributeQueryEmits
