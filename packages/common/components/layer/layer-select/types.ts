import { isArray, isString } from '@mapgis/webclient-vue3-ui-utils'
import type { PropType, ExtractPropTypes } from 'vue'
import { zondy } from '@mapgis/webclient-common'

const { LayerType, SublayerType } = zondy.enum

export const layerSelectProps = {
  /**
   * @description 选中的图层id
   */
  value: {
    type: [Array, String] as PropType<string[] | string>,
    default: () => []
  },
  /**
   * @description 全局的geoView对象
   */
  geoView: {
    type: Object,
    required: true
  },
  /**
   * @description 要筛选的图层类型，默认为m3d和3dtile
   */
  layerTypes: {
    type: Array as PropType<string[]>,
    default: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache]
  },
  /**
   * @description 要筛选的场景图层子图层类型，默认为m3dcache
   */
  sceneSubLayerTypes: {
    type: Array as PropType<string[]>,
    default: [SublayerType.IGSSceneSubM3DCache]
  },
  /**
   * @description 是否是多选 默认是多选
   */
  multiple: {
    type: Boolean,
    default: true
  },
  /**
   * @description select高度
   */
  height: {
    type: Number,
    default: 300
  },
  /**
   * @description 支持的最多显示的标签数量
   */
  maxTagCount: {
    type: Number,
    default: 2
  },
  /**
   * @description 每个标签每个最多显示的字数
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
   * @description tree-select的字段映射
   */
  fieldNames: {
    type: Object,
    default: {
      children: 'sublayers',
      label: 'title',
      value: 'id'
    }
  }
}

export const layerSelectEmits = {
  'update:value': (val: string | string[]) => isString(val) || isArray(val),
  change: (val, label: any, extra: any) => {
    void label
    void extra
    return isString(val) || isArray(val)
  }
}

export type LayerSelectProps = ExtractPropTypes<typeof layerSelectProps>
export type LayerSelectEmits = typeof layerSelectEmits
