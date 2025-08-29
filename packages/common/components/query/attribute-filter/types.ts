import { isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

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
  }
}

export const attributeFilterEmits = {
  'update:filterExpression': filterExpression => isString(filterExpression),
  submit: filterExpression => isString(filterExpression)
}

export type AttributeFilterProps = ExtractPropTypes<typeof attributeFilterProps>
export type AttributeFilterEmits = typeof attributeFilterEmits
