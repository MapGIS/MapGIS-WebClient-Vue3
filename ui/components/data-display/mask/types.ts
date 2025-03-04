import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const maskProps = {
  parentDivClass: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    required: true,
    default: false
  },
  text: {
    type: String,
    required: false,
    default: '加载中...'
  }
}

export const maskEmits = {}

export type MaskProps = ExtractPropTypes<typeof maskProps>
export type MaskEmits = typeof maskEmits
