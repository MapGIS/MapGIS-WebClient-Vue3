import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const skylineProps = {
  /**
   * @description 天际线2D图表容器ID
   */
  chartContainerId: {
    type: String,
    default: ''
  },
  /**
   * @description 天际线宽度
   */
  lineWidth: {
    type: Number,
    default: 2
  },
  /**
   * @description 天际线颜色
   */
  skylineColor: {
    type: String,
    default: 'rgb(255, 0, 0)'
  }
}

export const skylineEmits = {}

export type SkylineProps = ExtractPropTypes<typeof skylineProps>
export type SkylineEmits = typeof skylineEmits
