import type { ExtractPropTypes } from 'vue'

export const modelSettingProps = {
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
   * @description 是否显示启用PopUp按钮
   * @type Boolean
   */
  showPopUp: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示多模态切换按钮
   * @type Boolean
   */
  showModelSwitch: {
    type: Boolean,
    default: false
  }
}

export const modelSettingEmits = {
  /**
   * @description 是否启用模型缓存的拾取功能
   * @type enableModelPopUP
   */
  enableModelPopUp: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: string
    /**
     * @description 父图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 是否启用模型缓存的拾取功能
     * @type Boolean
     */
    enableModelPopUp: boolean
  }) => payload,
  /**
   * @description 是否启用模型多模态切换
   * @type enableModelSwitch
   */
  enableModelSwitch: (payload: {
    /**
     * @description 图层ID
     * @type String
     */
    layerId: string
    /**
     * @description 父图层ID
     * @type String
     */
    sublayerId: string
    /**
     * @description 是否启用模型多模态切换
     * @type Boolean
     */
    enableModelSwitch: boolean
  }) => payload
}

export type ModelSettingProps = ExtractPropTypes<typeof modelSettingProps>
export type ModelSettingEmits = typeof modelSettingEmits
