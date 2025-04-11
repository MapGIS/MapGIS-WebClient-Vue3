import {} from '@mapgis/client-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const terrainIsolineProps = {
  /**
   * @description 显示模式，0：等值线显示；1：等值面显示；2、等值线和面显示
   */
  mode: {
    type: Number,
    default: 2
  },
  /**
   * @description 等值线间距，单位米
   */
  contourInterval: {
    type: Number,
    default: 150
  },
  /**
   * @description 等高线宽度，取值[1,100]
   */
  contourWidth: {
    type: Number,
    default: 2
  },
  /**
   * @description 等值线颜色
   */
  contourColor: {
    type: String,
    default: 'rgba(255,0,0,1.0)'
  },
  /**
   * @description 等值面高程色表，提供不同高程的颜色
   */
  heightColors: {
    type: Array,
    default: []
  }
}

export const terrainIsolineEmits = {}

export type TerrainIsolineProps = ExtractPropTypes<typeof terrainIsolineProps>
export type TerrainIsolineEmits = typeof terrainIsolineEmits
