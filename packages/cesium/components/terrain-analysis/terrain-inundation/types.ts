import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const terrainInundationProps = {
  /**
   * @description 水面的起始高度
   */
  minHeight: {
    type: Number,
    default: 0
  },
  /**
   * @description 水面的淹没高度
   */
  maxHeight: {
    type: Number,
    default: 2000
  },
  /**
   * @description 水面的淹没速度，单位为米/秒
   */
  floodSpeed: {
    type: Number,
    default: 500
  },
  /**
   * @description 水面的颜色
   */
  waterColor: {
    type: String,
    default: 'rgba(149,232,249,0.5)'
  },
  /**
   * @description 反射光线的强度
   */
  sunShiny: {
    type: Number,
    default: 100
  },
  /**
   * @description 水流的速度
   */
  flowSpeed: {
    type: Number,
    default: 10.0
  },
  /**
   * @description 水面的波纹大小
   */
  rippleSize: {
    type: Number,
    default: 100.0
  },
  /**
   * @description 是否显示绘制区域
   */
  polygonVisible: {
    type: Boolean,
    default: true
  }
}

export const terrainInundationEmits = {}

export type TerrainInundationProps = ExtractPropTypes<typeof terrainInundationProps>
export type TerrainInundationEmits = typeof terrainInundationEmits
