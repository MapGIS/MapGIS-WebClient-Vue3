import { definePropType, isString, isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export type TabItem = {
  key: string
  title: string
  icon: string
  [key: string]: any
}

export const tabPanelProps = {
  /**
   * @description 选项列表，形如[{key,title,icon}]，其中icon支持 SVG、Base64、URL、MapGIS Iconfont
   */
  tabs: {
    type: definePropType<TabItem[]>(Array),
    default: () => []
  },
  /**
   * @description 当前激活选项面板的key
   */
  activeKey: {
    type: String,
    default: ''
  }
}

export const tabPanelEmits = {
  'update:activeKey': (key: String) => isString(key),
  change: tab => isObject(tab)
}

export type TabPanelProps = ExtractPropTypes<typeof tabPanelProps>
export type TabPanelEmits = typeof tabPanelEmits
