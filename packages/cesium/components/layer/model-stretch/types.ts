import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const modelStretchProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerId: {
    type: String,
    default: null
  },
  /**
   * @description 父图层ID
   * @type String
   */
  parentLayerId: {
    type: String,
    default: null
  },
  /**
   * @description 模型拉伸系数
   * @type Number
   * @default 1
   */
  stretchFactor: {
    type: Number,
    default: 1
  },
  /**
   * @description 模型拉伸参考高度
   * @type Number
   * @default 0
   */
  stretchReferenceHeight: {
    type: Number,
    default: 0
  },
  /**
   * @description 是否开启模型纹理拉伸
   * @type Boolean
   * @default false
   */
  enableModelTextureScale: {
    type: Boolean,
    default: true
  }
}

export const modelStretchEmits = {}

export type ModelStretchProps = ExtractPropTypes<typeof modelStretchProps>
export type ModelStretchEmits = typeof modelStretchEmits
