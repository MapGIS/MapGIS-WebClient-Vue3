import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const placementProps = {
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
  offset: {
    type: Array,
    validator: v => v.length === 2
  },
  // 层级
  zIndex: {
    type: Number,
    default: 1
  }
}

export const placementEmits = {}

export type PlacementProps = ExtractPropTypes<typeof placementProps>
export type PlacementEmits = typeof placementEmits
