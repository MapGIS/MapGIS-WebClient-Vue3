import { isObject, isNil, isString, isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { QueryLayerParams, QueryOtherOptions } from '../feature-query/types'
import { defaultQueryShowStyle } from '../feature-query/types'
import { isNumber } from '@turf/helpers'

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
  },
  /**
   * @description 是否启用属性过滤，默认启用
   */
  enableFilter: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否启用属性统计，默认启用
   */
  enableStatistics: {
    type: Boolean,
    default: true
  }
}

export const attributeTableBaseEmits = {
  // 属性表行单击
  attributeTableRowClick: ({ layer, feature, prevent }) => isObject(layer) && isObject(feature) && isBoolean(prevent),
  // 属性表行双击
  attributeTableRowDoubleClick: ({ layer, feature, prevent }) =>
    isObject(layer) && isObject(feature) && isBoolean(prevent),
  // 打开弹窗前
  beforePopupOpen: ({ layer, feature, popupOptions: { component, anchor, nameWidth, valueWidth, prevent } }) =>
    isObject(layer) &&
    isObject(feature) &&
    (isObject(component) || isString(component) || isNil(component)) &&
    isString(anchor) &&
    isNumber(nameWidth) &&
    isNumber(valueWidth) &&
    isBoolean(prevent),
  // 关闭弹窗后
  afterPopupClosed: ({ layer }) => isObject(layer),
  // 关闭
  close: () => true
}

export const attributeTableProps = {
  ...attributeTableBaseProps,
  /**
   * @description 是否激活，默认不激活
   */
  isActive: {
    type: Boolean,
    default: false
  }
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
