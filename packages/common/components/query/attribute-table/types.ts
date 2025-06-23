import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { QueryLayerParams, QueryOtherOptions } from '../feature-query/types'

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
  },
  /**
   * @description 是否可关闭，默认不显示关闭按钮
   */
  closable: {
    type: Boolean,
    default: false
  }
}

export const attributeTableBaseEmits = {
  close: () => true
}

export const attributeTableProps = {
  ...attributeTableBaseProps
}

export const attributeTableEmits = {
  ...attributeTableBaseEmits
}

export type AttributeTableProps = ExtractPropTypes<typeof attributeTableProps>
export type AttributeTableEmits = typeof attributeTableEmits

export const attributeTableListProps = {
  ...attributeTableBaseProps
}

export const attributeTableListEmits = {
  ...attributeTableBaseEmits
}

export type AttributeTableListProps = ExtractPropTypes<typeof attributeTableListProps>
export type AttributeTableListEmits = typeof attributeTableListEmits

export const attributeTableComposerProps = {
  /**
   * @description 图层列表参数
   */
  layersParams: {
    type: Array as PropType<QueryLayerParams[]>
  },
  ...attributeTableBaseProps
}

export const attributeTableComposerEmits = {
  ...attributeTableBaseEmits
}

export type AttributeTableComposerProps = ExtractPropTypes<typeof attributeTableComposerProps>
export type AttributeTableComposerEmits = typeof attributeTableComposerEmits
