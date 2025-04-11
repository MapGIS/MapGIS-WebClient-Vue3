import {} from '@mapgis/client-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const flattenProps = {
  /**
   * @description 压平到指定高度，绝对海拔高度，单位米
   */
  flattenHeight: {
    type: Number,
    default: 0
  },
  /**
   * @description 是否根据模型ID压平
   */
  flattenWithId: {
    type: Boolean,
    default: true
  }
}

export const flattenEmits = {}

export type FlattenProps = ExtractPropTypes<typeof flattenProps>
export type FlattenEmits = typeof flattenEmits
