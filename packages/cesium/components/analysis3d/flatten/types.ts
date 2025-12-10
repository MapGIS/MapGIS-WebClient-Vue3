import {} from '@mapgis/webclient-vue3-ui-utils'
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
   * @description 压平方式，global: 要素ID压平，vertex: 顶点压平
   */
  flattenMode: {
    type: String,
    default: 'vertex',
    validator: v => ['global', 'vertex'].includes(v)
  }
}

export const flattenEmits = {}

export type FlattenProps = ExtractPropTypes<typeof flattenProps>
export type FlattenEmits = typeof flattenEmits
