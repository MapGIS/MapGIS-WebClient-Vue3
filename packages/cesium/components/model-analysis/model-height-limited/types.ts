import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum HeightLimitedAreaEnum {
  Draw = 'draw',
  Input = 'input'
}

export const modelHeightLimitedProps = {
  /**
   * @description 限高高度，单位米
   */
  height: {
    type: Number,
    default: 80
  },
  /**
   * @description 限高区域颜色
   */
  limitedColor: {
    type: String,
    default: 'rgba(255,0,0,0.5)'
  },
  /**
   * @description 限高区域辅助面颜色
   */
  polygonColor: {
    type: String,
    default: 'rgba(255,255,255,0.5)'
  },
  /**
   * @description 是否显示限高区域辅助面
   */
  polygonVisible: {
    type: Boolean,
    default: false
  }
}

export const modelHeightLimitedEmits = {}

export type ModelHeightLimitedProps = ExtractPropTypes<typeof modelHeightLimitedProps>
export type ModelHeightLimitedEmits = typeof modelHeightLimitedEmits
