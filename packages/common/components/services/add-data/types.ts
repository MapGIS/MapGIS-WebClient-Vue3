import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'
import type { TokenAttachType } from '@mapgis/webclient-common'

/**
 * 文件项接口
 * 定义了可添加文件的相关属性
 */
export interface FileItem {
  id: string // 文件项唯一标识
  label?: string // 文件项显示标签
  accept?: string // 接受的文件类型（如 '.json,.kml'）
}

/**
 * 数据项接口
 * 定义了数据的相关属性
 */
export interface DataItem {
  id?: string // 数据项唯一标识
  type: string // 数据类型（如 'geojson', 'kml' 等）
  tokenKey?: string // 认证令牌键名
  tokenValue?: string // 认证令牌值
  tokenPosition?: TokenAttachType // 令牌附加位置类型
  url: string // 数据源URL地址
  title: string // 数据项显示标题
  visible?: boolean // 是否可见
  editable?: boolean // 是否可编辑
}

/**
 * 数据类型项接口
 * 用于描述数据类型的选项
 */
export interface DataTypeItem {
  value: string // 数据类型的值
  text: string // 数据类型的显示文本
}

export const addDataProps = {
  // 数据列表
  dataList: {
    type: Array as PropType<DataItem[]>
  },
  // 文件类型项，文件类型的扩展
  fileItems: {
    type: Array as PropType<FileItem[]>
  }
}

export const addDataEmits = {
  addCustomLayer: (value: {}) => value,
  removeCustomLayer: (value: {}) => value,
  customFileInfo: (value: {}) => value
}

export type AddDataProps = ExtractPropTypes<typeof addDataProps>
export type AddDataEmits = typeof addDataEmits

export const addDataListProps = {
  // 数据列表
  dataList: {
    type: Array as PropType<DataItem[]>
  },
  // 数据类型集
  dataTypes: {
    type: Array as PropType<DataTypeItem[]>
  }
}

export const addDataListEmits = {
  addCustomLayer: (value: {}) => value,
  removeCustomLayer: (value: {}) => value
}

export type AddDataListProps = ExtractPropTypes<typeof addDataListProps>
export type AddDataListEmits = typeof addDataListEmits
