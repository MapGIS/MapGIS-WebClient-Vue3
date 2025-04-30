import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const shadowProps = {
  /**
   * @description 时间流逝速度，是真实时间流逝的倍率
   */
  timeFlowSpeed: {
    type: Number,
    default: 14400
  },
  /**
   * @description 底部高程，单位米
   */
  bottomHeight: {
    type: Number,
    default: 0
  },
  /**
   * @description 拉伸高度，单位米
   */
  extrudeHeight: {
    type: Number,
    default: 30
  },
  /**
   * @description 间距，单位米
   */
  spacing: {
    type: Number,
    default: 10
  },
  /**
   * @description 顶点大小，单位像素
   */
  pointSize: {
    type: Number,
    default: 10
  },
  /**
   * @description 颜色方案
   */
  colorScheme: {
    type: Array,
    default: () => [
      { color: 'rgba(0, 255, 0, 1)', rate: 0 },
      { color: 'rgba(255, 255, 0, 1)', rate: 0.5 },
      { color: 'rgba(255, 0, 0, 1)', rate: 1 }
    ]
  }
}

export const shadowEmits = {}

export type ShadowProps = ExtractPropTypes<typeof shadowProps>
export type ShadowEmits = typeof shadowEmits
