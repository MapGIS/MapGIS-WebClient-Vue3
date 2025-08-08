import { isNumber, isObject, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { QueryLayerParams, QueryOtherOptions, QueryResultParams } from '../feature-query/types'
import { defaultQueryResult, defaultQueryShowStyle } from '../feature-query/types'

export interface FilterItem {
  id: string
  condition: string
  firstField: string
  operValue: string
  secondField: string
  secondFieldBetweent: [string, string]
  valueType: string
}

export interface FieldData {
  alias: string
  name: string
  type: string
}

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
   * @description 属性过滤条件
   */
  attributeFilter: {
    type: String,
    default: ''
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

export const attributeFilterEmits = {
  // 查询参数变化
  queryParamsChange: ({ queryLayer, options }: { queryLayer: QueryLayerParams; options: QueryOtherOptions }) =>
    isObject(queryLayer) && isObject(options),
  // 清除查询结果
  clear: () => true
}

export const attributeFilterItemProps = {
  /**
   * @description 表达式列表项
   * @type Object
   */
  filterItem: {
    type: Object as PropType<FilterItem>
  },
  /**
   * @description 进行属性过滤的图层属性字段信息
   * @type Array
   */
  fieldData: {
    type: Array as PropType<FieldData[]>,
    default: () => []
  }
}

export const attributeFilterItemEmits = {
  change: val => isString(val),
  remove: () => true
}

export const attributeFilterGroupProps = {
  /**
   * @description 进行属性过滤的图层属性字段信息
   * @type Array
   */
  fieldData: {
    type: Array as PropType<FieldData[]>,
    default: () => []
  },
  /**
   * @description 表达式集合连接符
   * @type String
   */
  groupItemOper: {
    type: String,
    default: 'AND'
  },
  /**
   * @description 表达式列表集合
   * @type Array
   */
  filterGroup: {
    type: Array as PropType<FilterItem[]>,
    default: () => []
  }
}

export const attributeFilterGroupEmits = {
  'update:groupItemOper': val => isString(val),
  'update:filterGroup': () => true,
  removeGroup: () => true,
  addGroupItem: () => true,
  removeGroupItem: val => isNumber(val)
}

export type AttributeFilterProps = ExtractPropTypes<typeof attributeFilterProps>
export type AttributeFilterEmits = typeof attributeFilterEmits
export type AttributeFilterItemProps = ExtractPropTypes<typeof attributeFilterItemProps>
export type AttributeFilterItemEmits = typeof attributeFilterItemEmits
export type AttributeFilterGroupProps = ExtractPropTypes<typeof attributeFilterGroupProps>
export type AttributeFilterGroupEmits = typeof attributeFilterGroupEmits
