import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface ExcavateImg {
  label: string
  value: string
}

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
    type: Array as PropType<ExcavateImg[]>,
    default: () => []
  },
  /**
   * @description 地形侧边填充的纹理选项
   */
  terrainWallFillImages: {
    type: Array as PropType<ExcavateImg[]>,
    default: () => []
  },
  /**
   * @description 模型封边的纹理
   */
  modelFillImages: {
    type: Array as PropType<ExcavateImg[]>,
    default: () => []
  }
}

export const excavationEmits = {}

export type ExcavationProps = ExtractPropTypes<typeof excavationProps>
export type ExcavationEmits = typeof excavationEmits
