import { isArray, isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { QueryLayerParams, QueryOtherOptions } from '@mapgis/webclient-vue3-common-components'
import type { ExtractPropTypes, PropType } from 'vue'

export interface AttributeTableQueryInfo {
  queryServer?: object
  queryMethodName?: string
  queryOptions?: object
  queryLayerType?: string
  children?: AttributeTableQueryInfo[]
}

export const attributeTableProps = {
  /**
   * @description 当前属性表查询参数
   */
  layerParams: {
    type: [Object, Array] as PropType<QueryOtherOptions | QueryLayerParams[]>
  },
  /**
   * @description 当前属性表其他查询参数
   */
  queryOtherOptions: {
    type: Object as PropType<QueryOtherOptions>
  }
}

export const attributeTableEmits = {}

export const attributeTableNormalProps = {
  /**
   * @description 当前属性表查询参数
   */
  layerParams: {
    type: Object as PropType<QueryLayerParams>
  },
  /**
   * @description 当前属性表其他查询参数
   */
  queryOtherOptions: {
    type: Object as PropType<QueryOtherOptions>
  },
  /**
   * @description 绘制样式
   */
  style: {
    type: Object,
    default: () => {
      return {
        // 点、线、区颜色
        pointColor: 'rgba(24, 144, 255, 1)',
        // 点大小
        pointSize: 10,
        // 线颜色
        lineColor: 'rgba(24, 144, 255, 1)',
        // 线宽度
        lineWidth: 2,
        // 面填充颜色
        fillColor: 'rgba(24, 144, 255, 0.3)'
      }
    }
  }
}

export const attributeTableNormalEmits = {}

export const attributeTableHeaderProps = {
  /**
   * @description 当前属性表已勾选的数量
   */
  selectedRowNum: {
    type: Number,
    default: 0
  },
  /**
   * @description 是否进行范围过滤
   */
  filterWithMap: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否高亮已选择
   */
  hightlightSelection: {
    type: Boolean,
    default: false
  },
  /**
   * @description 属性表展示列
   */
  columns: {
    type: Array,
    default: () => []
  },
  /**
   * @description 属性表是否全屏显示
   */
  isFullscreen: {
    type: Boolean,
    default: false
  }
}

export const attributeTableHeaderEmits = {
  // 重置勾选事件
  'clear-select': () => true,
  // 表格刷新事件
  refresh: () => true,
  // 列重置事件
  'reset-columns': () => true,
  'fullscreen-change': () => true
}

export const attributeTableColumnSettingProps = {
  /**
   * @description 属性表展示列
   */
  columns: {
    type: Array,
    default: () => []
  }
}

export const attributeTableColumnSettingEmits = {
  // 列重置事件
  'reset-columns': () => true
}

export const attributeTableContentProps = {
  /**
   * @description 属性表加载状态
   */
  loading: {
    type: Boolean,
    default: false
  },
  /**
   * @description 属性表展示列
   */
  columns: {
    type: Array,
    default: () => []
  },
  /**
   * @description 属性表展示数据
   */
  attributeTableData: {
    type: Array,
    default: () => []
  },
  /**
   * @description 属性表rowKey
   */
  rowKey: {
    type: String,
    default: 'fid'
  }
}

export const attributeTableContentEmits = {
  // 表格勾选行变化事件
  'select-rows-change': (selectedRowKeys, selectedRows) => isArray(selectedRowKeys) && isArray(selectedRows),
  // 表格行单击事件
  'row-click': row => isObject(row),
  // 表格行双击事件
  'row-dbclick': row => isObject(row)
}

export const attributeTableFooterProps = {
  /**
   * @description 属性表数据条数
   */
  pagination: {
    type: Object,
    default: () => {
      return { current: 1, pageSize: 10, total: 0, pageSizeOptions: ['5', '10', '20', '30', '50'] }
    }
  }
}

export const attributeTableFooterEmits = {
  'page-change': () => true
}

export type AttributeTableProps = ExtractPropTypes<typeof attributeTableProps>
export type AttributeTableEmits = typeof attributeTableEmits
export type AttributeTableNormalProps = ExtractPropTypes<typeof attributeTableNormalProps>
export type AttributeTableNormalEmits = typeof attributeTableNormalEmits
export type AttributeTableHeaderProps = ExtractPropTypes<typeof attributeTableHeaderProps>
export type AttributeTableHeaderEmits = typeof attributeTableHeaderEmits
export type AttributeTableColumnSettingProps = ExtractPropTypes<typeof attributeTableColumnSettingProps>
export type AttributeTableColumnSettingEmits = typeof attributeTableColumnSettingEmits
export type AttributeTableContentProps = ExtractPropTypes<typeof attributeTableContentProps>
export type AttributeTableContentEmits = typeof attributeTableContentEmits
export type AttributeTableFooterProps = ExtractPropTypes<typeof attributeTableFooterProps>
export type AttributeTableFooterEmits = typeof attributeTableFooterEmits
