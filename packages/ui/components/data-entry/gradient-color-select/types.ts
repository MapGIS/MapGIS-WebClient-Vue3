import { isString, isBoolean } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface GradientColorOption {
  colors: string
  style: string
}

export const gradientColorSelectProps = {
  /**
   * @description 渐变颜色选项，形如{[colors, style]}，其中colors以逗号分隔的16进制颜色，style是基于colors的渐变样式，
   *              示例：colors: "#D53E4F,#FB8D59,#FEE08B,#FFFFBF,#E6F598,#99D594,#3288BD"
   *                    style: "-webkit-linear-gradient(left,#D53E4F,#FB8D59,#FEE08B,#FFFFBF,#E6F598,#99D594,#3288BD)"
   */
  colorsOptions: {
    type: Array as PropType<GradientColorOption[]>,
    default: () => {
      return []
    }
  },
  /**
   * @description 渐变颜色值
   */
  colors: {
    type: String
  },
  /**
   * @description 是否禁用
   */
  disabled: {
    type: Boolean,
    default: false
  }
}

export const gradientColorSelectEmits = {
  'update:colors': (colors: string) => isString(colors),
  change: (colors: string, isAuto: boolean) => isString(colors) && isBoolean(isAuto)
}

export type GradientColorSelectProps = ExtractPropTypes<typeof gradientColorSelectProps>
export type GradientColorSelectEmits = typeof gradientColorSelectEmits
