import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

/**
 * 模型变换工具类型
 */
export enum ModelTransformType {
  translateTool = 'translateTool',
  rotateTool = 'rotateTool',
  scaleTool = 'scaleTool'
}

export const modelTransformProps = {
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
  }
}

export const modelTransformEmits = {
  /**
   * @description 保存图层矩阵信息
   * @type saveModelTransform
   */
  saveModelTransform: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: String
    /**
     * @description 子图层ID
     * @type String
     */
    sublayerId: string
  }) => payload
}

export type ModelTransformProps = ExtractPropTypes<typeof modelTransformProps>
export type ModelTransformEmits = typeof modelTransformEmits
