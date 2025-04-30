import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const placementProps = {
  /**
   * @description 位置
   */
  position: {
    type: String,
    default: 'bottom-right',
    validator: v =>
      [
        'top-right',
        'top-left',
        'bottom-right',
        'bottom-left',
        'top-center',
        'bottom-center',
        'center-right',
        'center-left',
        'center-center'
      ].includes(v)
  },
  /**
   * @description 偏移，单位像素，数组结构，两个元素都是 number，[top&bottom, left&right]
   */
  offset: {
    type: Array,
    validator: v => v.length === 2
  },
  /**
   * @description 层次顺序
   */
  zIndex: {
    type: Number,
    default: 1
  }
}

export const placementEmits = {}

export type PlacementProps = ExtractPropTypes<typeof placementProps>
export type PlacementEmits = typeof placementEmits
