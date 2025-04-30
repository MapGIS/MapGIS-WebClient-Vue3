import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const sceneProjectorProps = {
  /**
   * @description 投放列表，以图层分类
   */
  projectors: {
    type: Array,
    default: () => []
  },
  /**
   * @description 默认选择的图层ID
   */
  defaultSelectedLayerId: {
    type: String,
    default: ''
  },
  /**
   * @description 最大视频投放数量
   */
  maxProjectors: {
    type: Number,
    default: 10
  },
  /**
   * @description 是否禁止输入图片地址
   */
  disabledImageUrlInput: {
    type: Boolean,
    default: false
  },
  /**
   * @description 相机模型地址
   */
  modelUrl: {
    type: String,
    default: ''
  },
  /**
   * @description 相机模型偏移量
   */
  modelOffset: {
    type: Object,
    default: () => ({ headingOffset: -90, pitchOffset: 0, rollOffset: 0 })
  },
  /**
   * @description 相机模型缩放比例
   */
  modelScale: {
    type: Number,
    default: 1
  }
}

export const sceneProjectorEmits = {}

export type SceneProjectorProps = ExtractPropTypes<typeof sceneProjectorProps>
export type SceneProjectorEmits = typeof sceneProjectorEmits
