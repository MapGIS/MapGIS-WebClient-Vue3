import { isObject, isArray, isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const labelStyleProps = {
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
   * @description 是否采用form包装
   */
  hasFormWrapper: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否显示图层名称
   */
  showLayerName: {
    type: Boolean,
    default: true
  }
}

export const labelStyleEmits = {
  /**
   * 注记样式变化
   */
  change: (payload: { labelsVisible: boolean; labelingInfo: object }) =>
    isObject(payload) && isBoolean(payload.labelsVisible) && isArray(payload.labelingInfo)
}

export type LabelStyleProps = ExtractPropTypes<typeof labelStyleProps>
export type LabelStyleEmits = typeof labelStyleEmits
