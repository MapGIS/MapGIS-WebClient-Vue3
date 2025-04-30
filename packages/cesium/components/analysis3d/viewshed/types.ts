import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const viewshedProps = {
  /**
   * @description 观测点的附加高度
   */
  additionalHeight: {
    type: Number,
    default: 1.8
  },
  /**
   * @description 观察点的水平视角范围
   */
  horizontalAngle: {
    type: Number,
    default: 60
  },
  /**
   * @description 观察点的垂直视角范围
   */
  verticalAngle: {
    type: Number,
    default: 60
  },
  /**
   * @description 可视颜色
   */
  visibleColor: {
    type: String,
    default: 'rgba(0, 255, 0, 1.0)'
  },
  /**
   * @description 不可视颜色
   */
  invisibleColor: {
    type: String,
    default: 'rgba(255, 0, 0, 1.0)'
  },
  /**
   * @description 提示线颜色
   */
  hintLineColor: {
    type: String,
    default: 'rgba(255, 255, 255, 1.0)'
  },
  /**
   * @description 提示面颜色
   */
  hintSurfaceColor: {
    type: String,
    default: 'rgba(79, 238, 215, 0.2)'
  }
}

export const viewshedEmits = {}

export type ViewshedProps = ExtractPropTypes<typeof viewshedProps>
export type ViewshedEmits = typeof viewshedEmits
