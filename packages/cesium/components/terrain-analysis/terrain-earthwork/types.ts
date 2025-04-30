import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const terrainEarthworkProps = {
  /**
   * @description 采样的数据类型，0.0：地形；1.0：模型；2.0：场景，当采样类型选择模型或场景时，采样速度会变慢
   */
  dataType: {
    type: Number,
    default: 0.0
  },
  /**
   * @description X坐标方向采样点的个数，数值越大采样点越多，采样耗时越久
   */
  xPaneNum: {
    type: Number,
    default: 16
  },
  /**
   * @description Y坐标方向采样点的个数，数值越大采样点越多，采样耗时越久
   */
  yPaneNum: {
    type: Number,
    default: 16
  },
  /**
   * @description 填挖方平整高程，单位米，低于该高度会计算填方体积，高于该高度会计算挖方体积
   */
  height: {
    type: Number,
    default: 2000
  },
  /**
   * @description 挖方颜色
   */
  cutColor: {
    type: String,
    default: 'rgba(0, 0, 255, 0.5)'
  },
  /**
   * @description 填方颜色
   */
  fillColor: {
    type: String,
    default: 'rgba(255,165,0,0.5)'
  }
}

export const terrainEarthworkEmits = {}

export type TerrainEarthworkProps = ExtractPropTypes<typeof terrainEarthworkProps>
export type TerrainEarthworkEmits = typeof terrainEarthworkEmits
