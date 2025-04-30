import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const excavationProps = {
  /**
   * @description 开挖深度
   */
  excavateDepth: {
    type: Number,
    default: () => 500
  },
  /**
   * @description 地形底面填充的纹理选项
   */
  terrainGroundFillImages: {
    type: Array,
    default: () => []
  },
  /**
   * @description 地形侧边填充的纹理选项
   */
  terrainWallFillImages: {
    type: Array,
    default: () => []
  },
  /**
   * @description 模型封边的纹理
   */
  modelFillImage: {
    type: String,
    default: ''
  }
}

export const excavationEmits = {}

export type ExcavationProps = ExtractPropTypes<typeof excavationProps>
export type ExcavationEmits = typeof excavationEmits
