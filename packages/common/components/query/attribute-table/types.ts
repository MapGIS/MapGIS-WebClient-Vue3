import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { QueryLayerParams, QueryOtherOptions } from '@mapgis/webclient-vue3-common-components'

export const attributeTableBaseProps = {
  /**
   * @description 图层参数
   */
  layerParams: {
    type: Object as PropType<QueryLayerParams>
  },
  /**
   * @description 其他查询选项
   */
  queryOtherOptions: {
    type: Object as PropType<QueryOtherOptions>
  },
  /**
   * @description 自定义属性表容器高度
   */
  customMaxHeight: {
    type: Function,
    default: tableElement => {
      return document.body.clientHeight - tableElement.getBoundingClientRect().top
    }
  }
}

export const attributeTableProps = {
  ...attributeTableBaseProps
}

export const attributeTableEmits = {}

export type AttributeTableProps = ExtractPropTypes<typeof attributeTableProps>
export type AttributeTableEmits = typeof attributeTableEmits

export const attributeTableListProps = {
  ...attributeTableBaseProps
}

export const attributeTableListEmits = {}

export type AttributeTableListProps = ExtractPropTypes<typeof attributeTableListProps>
export type AttributeTableListEmits = typeof attributeTableListEmits

export const attributeTableGroupListProps = {
  /**
   * @description 图层列表参数
   */
  layersParams: {
    type: Array as PropType<QueryLayerParams[]>
  },
  /**
   * @description 其他查询选项
   */
  queryOtherOptions: {
    type: Object as PropType<QueryOtherOptions>
  },
  /**
   * @description 自定义属性表容器高度
   */
  customMaxHeight: {
    type: Function,
    default: tableElement => {
      return document.body.clientHeight - tableElement.getBoundingClientRect().top
    }
  }
}

export const attributeTableGroupListEmits = {}

export type AttributeTableGroupListProps = ExtractPropTypes<typeof attributeTableGroupListProps>
export type AttributeTableGroupListEmits = typeof attributeTableGroupListEmits
