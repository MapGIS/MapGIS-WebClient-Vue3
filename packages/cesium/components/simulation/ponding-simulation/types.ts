import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum RainFallLevelEnum {
  Small,
  Middle,
  Heavy,
  Rainstorm
}

export const pondingSimulationProps = {
  /**
   * @description 日降雨量（毫米）
   */
  rainFallDaily: {
    type: Number,
    default: 1000
  },
  /**
   * @description 降雨时间（小时）
   */
  pondingTime: {
    type: Number,
    default: 24
  },
  /**
   * @description 积水颜色
   */
  floodColor: {
    type: String,
    default: 'rgba(149,232,249,0.5)'
  },
  /**
   * @description 排水速度（立方米/小时）
   */
  drainageSpeed: {
    type: Number,
    default: 0
  },
  /**
   * @description 是否显示绘制区域
   */
  polygonVisible: {
    type: Boolean,
    default: true
  }
}

export const pondingSimulationEmits = {}

export type PondingSimulationProps = ExtractPropTypes<typeof pondingSimulationProps>
export type PondingSimulationEmits = typeof pondingSimulationEmits
