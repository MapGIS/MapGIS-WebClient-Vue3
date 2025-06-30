import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import type { ClassificationItem } from '../../../../ui/components/data-entry/classification-setting/types'

export const terrainSlopeProps = {
  /**
   * @description 显示模式，0：坡度面显示；1、坡向箭头显示；2、坡度面和坡向箭头显示
   */
  mode: {
    type: Number,
    default: 2
  },
  /**
   * @description 坡度色表，提供0-90度的不同坡度范围的颜色，形如：[{min, max, config}]
   */
  slopeColors: {
    type: definePropType<ClassificationItem[]>(Array),
    default: []
  },
  /**
   * @description 坡度面颜色是否有渐变效果
   */
  gradual: {
    type: Boolean,
    default: true
  },
  /**
   * @description 箭头密度，x,y方向上的重复次数，取值范围 [1, 100]
   */
  slopeArrowRepeat: {
    type: Number,
    default: 10
  }
}

export const terrainSlopeEmits = {}

export type TerrainSlopeProps = ExtractPropTypes<typeof terrainSlopeProps>
export type TerrainSlopeEmits = typeof terrainSlopeEmits
