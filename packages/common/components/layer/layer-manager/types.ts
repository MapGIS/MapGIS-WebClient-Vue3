import type { Component, ExtractPropTypes } from 'vue'
import type ShowMode from './enum/showMode'
import type EditMenuType from './enum/editMenuType'

export const layerManagerProps = {
  /**
   * @description 图层操作列表配置，每一类图层都有自己的操作列表，可以通过此参数进行覆盖和扩展，形如[{id,label,icon,action}]，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如({})，监听属性
   * @type Object
   */
  layerOpertions: {
    type: Object,
    default: {}
  },
  /**
   * @description 图层树高度，设置高度有助于提升渲染性能，非监听属性
   * @type Number
   */
  layerTreeHeight: {
    type: Number,
    default: 600
  }
}
export const layerManagerSearchProps = {
  /**
   * @description 搜索提示文字
   * @type String
   */
  placeholder: {
    type: String,
    default: ' 搜索'
  },
  /**
   * @description 搜索内容
   * @type String
   */
  value: {
    type: String,
    default: null
  }
}
export const layerManagerTreeProps = {
  /**
   * @description 图层操作列表配置，每一类图层都有自己的操作列表，可以通过此参数进行覆盖和扩展，形如[{id,label,icon,action}]，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如({})
   * @type Object
   */
  layerOpertions: {
    type: Object,
    default: {}
  },
  /**
   * @description 图层树数据
   * @type Array
   */
  treeData: {
    type: Array,
    default: []
  },
  /**
   * @description 图层树高度，设置高度有助于提升渲染性能，非监听属性
   * @type Number
   */
  layerTreeHeight: {
    type: Number,
    default: 600
  }
}
export const layerManagerTreeMenuProps = {
  /**
   * @description 图层操作列表配置
   * @type Array
   */
  menuConfig: {
    type: Array<MenuConfig>,
    default: []
  },
  /**
   * @description 图层树中一个图层对应的JSON对象
   * @type Object
   */
  layerTreeItem: {
    type: Object,
    default: {}
  }
}

export const layerManagerEmits = {
  /**
   * @description 打开模型变换面板事件
   * @type openModelTransformPanel
   */
  openModelTransformPanel: (payload: {}) => payload,
  /**
   * @description 打开模型设置板面事件
   * @type openModelSettingPanel
   */
  openModelSettingPanel: (payload: {}) => payload,
  /**
   * @description 打开模型拉伸面板事件
   * @type openModelStretchPanel
   */
  openModelStretchPanel: (payload: {}) => payload
}
export const layerManagerSearchEmits = {
  searchChanged: (payload: { searchValue: String }) => payload
}

/**
 * @description 图层树事件集合
 * @type LayerManagerTreeEmits
 */
export const layerManagerTreeEmits = {
  /**
   * @description 图层顺序改变事件
   * @type layerIndexChanged
   */
  layerIndexChanged: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 要移动到的层级
     * @type Number
     */
    index: Number
  }) => payload,
  /**
   * @description 图层显隐改变事件
   * @type layerVisibleChanged
   */
  layerVisibleChanged: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层显隐状态
     * @type Boolean
     */
    visible: Boolean
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload,
  /**
   * @description 图层透明度改变事件
   * @type layerOpacityChanged
   */
  layerOpacityChanged: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层透明度
     * @type Number
     */
    opacity: Number
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload,
  /**
   * @description 图层名称改变事件
   * @type layerTitleChanged
   */
  layerTitleChanged: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层名称
     * @type String
     */
    title: String
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload
}

export const layerManagerTreeMenuEmits = {
  /**
   * @description 显示编辑图层标题面板
   * @type showTitlePanel
   */
  showTitlePanel: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload,
  /**
   * @description 显示编辑图层透明度面板
   * @type showOpacityPanel
   */
  showOpacityPanel: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload,
  /**
   * @description 图层显隐改变事件
   * @type layerVisibleChanged
   */
  layerVisibleChanged: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 图层或子图层类型
     * @type String
     */
    layerType: string
  }) => payload
}

export type LayerManagerProps = ExtractPropTypes<typeof layerManagerProps>
export type LayerManagerSearchProps = ExtractPropTypes<typeof layerManagerSearchProps>
export type LayerManagerTreeProps = ExtractPropTypes<typeof layerManagerTreeProps>
export type LayerManagerTreeMenuProps = ExtractPropTypes<typeof layerManagerTreeMenuProps>
export type LayerManagerEmits = typeof layerManagerEmits
export type LayerManagerSearchEmits = typeof layerManagerSearchEmits
export type LayerManagerTreeEmits = typeof layerManagerTreeEmits
export type LayerManagerTreeMenuEmits = typeof layerManagerTreeMenuEmits

export interface MenuConfig {
  /**
   * @description 操作项ID
   * @type EditMenuType
   */
  id: EditMenuType
  /**
   * @description 操作项名称
   * @type String
   */
  label: string
  /**
   * @description 操作项图标
   * @type String
   */
  icon: string
  /**
   * @description 替换当前操作项的默认行为
   * @type Function
   */
  action: Function
  /**
   * @description 操作项是否在地图视图或场景视图中显示，参考ShowMode枚举
   * @type ShowMode
   */
  mode: ShowMode
  /**
   * @description 设置当前操作项要打开的组件，不设置则打开默认组件，没有对应的组件，则不打开
   * @type Component
   */
  component: Component
}

export enum EidtTabType {
  layerTree = 'layerTree',
  layerInfo = 'layerInfo',
  layerAttribute = 'layerAttribute',
  layerStyle = 'layerStyle',
  modelTransform = 'modelTransform',
  labelStyle = 'labelStyle'
}
