import { isArray, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { PropType, ExtractPropTypes } from 'vue'
import { zondy } from '@mapgis/webclient-common'

const { LayerType, SubLayerType } = zondy.enum

export const layerSelectProps = {
  /**
   * @description 选中的图层id，单选为string类型，多选为数组类型，默认为空数组
   */
  value: {
    type: [Array, String] as PropType<string[] | string>,
    default: () => []
  },
  /**
   * @description 要选择的图层类型，默认为M3D模型缓存和Cesium 3D Tiles模型缓存图层
   */
  layerTypes: {
    type: Array as PropType<string[]>,
    default: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache]
  },
  /**
   * @description 要选择的子图层类型，默认为M3D模型缓存
   */
  sublayerTypes: {
    type: Array as PropType<string[]>,
    default: [SubLayerType.IGSSceneSubM3DCache]
  },
  /**
   * @description 对图层进行的额外筛选函数，支持自定义筛选，比如某些图层只支持M3D 2.0，默认不进行筛选
   */
  filterLayerCallBack: {
    type: Function as PropType<(parentLayerId: number, layerId?: number) => boolean>,
    default: () => true
  },
  /**
   * @description 是否是多选，默认是多选
   */
  multiple: {
    type: Boolean,
    default: true
  },
  /**
   * @description 选择器高度，单位像素
   */
  height: {
    type: Number,
    default: 300
  },
  /**
   * @description 最多显示多少个标签
   */
  maxTagCount: {
    type: Number,
    default: 2
  },
  /**
   * @description 最大显示的标签文本长度
   */
  maxTagTextLength: {
    type: Number,
    default: 6
  },
  /**
   * @description 下拉菜单是否和选择器同宽
   */
  dropdownMatchSelectWidth: {
    type: Boolean,
    default: false
  },
  /**
   * @description 替换 treeNode 中 label,value,children 字段为 treeData 中对应的字段
   */
  fieldNames: {
    type: Object,
    default: {
      label: 'title',
      value: 'key',
      children: 'sublayers'
    }
  },
  /**
   * @description 父图层和子图层是否严格关联，true: 过滤后必须要有子图层，父图层才显示。false: 过滤后就算没有子图层，如果传了父图层类型，也显示
   * @type Boolean
   * @default true
   */
  checkStrictly: {
    type: Boolean,
    default: true
  }
}

export const layerSelectEmits = {
  'update:value': (value: string | string[]) => isString(value) || isArray(value),
  change: (value, label: any, extra: any) => {
    void label
    void extra
    return isString(value) || isArray(value)
  }
}

export type LayerSelectProps = ExtractPropTypes<typeof layerSelectProps>
export type LayerSelectEmits = typeof layerSelectEmits
