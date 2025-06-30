import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import type { ClassificationItem } from '../../../../ui/components/data-entry/classification-setting/types'

export const terrainIsolineProps = {
  /**
   * @description 显示模式，0：等高线显示；1：等高面显示；2、等高线和面显示
   */
  mode: {
    type: Number,
    default: 2
  },
  /**
   * @description 等高线间距，单位米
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
   * @description 等高线颜色
   */
  contourColor: {
    type: String,
    default: 'rgba(255,0,0,1.0)'
  },
  /**
   * @description 等值面透明度，取值[0.0,1.0]
   */
  surfaceAlpha: {
    type: Number,
    default: 0.8
  },
  /**
   * @description 等高面高程色表，提供不同高程的颜色
   */
  heightColors: {
    type: definePropType<ClassificationItem[]>(Array),
    default: []
  }
}

export const terrainIsolineEmits = {}

export type TerrainIsolineProps = ExtractPropTypes<typeof terrainIsolineProps>
export type TerrainIsolineEmits = typeof terrainIsolineEmits
