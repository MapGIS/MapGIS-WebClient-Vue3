import type { ExtractPropTypes } from 'vue'

export const modelTransformProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerId: {
    type: String,
    default: null
  },
  /**
   * @description 子图层ID
   * @type String
   */
  sublayerId: {
    type: String,
    default: null
  },
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示保存按钮
   * @type Object
   */
  showSaveButton: {
    type: Object,
    default: null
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

/**
 * 当前激活的编辑工具
 */
export enum ActivedTooolType {
  translateTool = 'translateTool',
  rotateTool = 'rotateTool',
  scaleTool = 'scaleTool'
}
