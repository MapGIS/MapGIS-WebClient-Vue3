import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const modelStretchProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerId: {
    type: String
  },
  /**
   * @description 子图层ID
   * @type String
   */
  sublayerId: {
    type: String
  },
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object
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
