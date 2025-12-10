import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const flowFieldProps = {
  /**
   *  @description 服务地址
   */
  serviceUrl: {
    type: String
  },
  /**
   *  @description 最大粒子数
   */
  particlesNumber: {
    type: Number,
    default: 150000
  },
  /**
   *  @description 最大粒子数设置的下限
   */
  minParticlesNumber: {
    type: Number,
    default: 0
  },
  /**
   *  @description 最大粒子数设置的上限
   */
  maxParticlesNumber: {
    type: Number,
    default: 200000
  },
  /**
   *  @description 拖尾透明度
   */
  fadeOpacity: {
    type: Number,
    default: 0.95
  },
  /**
   *  @description 粒子速度因子
   */
  speedFactor: {
    type: Number,
    default: 0.5
  },
  /**
   *  @description 线宽
   */
  lineWidth: {
    type: Number,
    default: 2
  }
}

export const flowFieldEmits = {}

export type FlowFieldProps = ExtractPropTypes<typeof flowFieldProps>
export type FlowFieldEmits = typeof flowFieldEmits
