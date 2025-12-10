import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface CityGrowDataSource {
  url: string // 数据源
  tokenKey?: number // 数据源的tokenkey
  tokenValue?: string // 数据源的tokenValue
}

export const cityGrowProps = {
  /**
   * 数据源列表
   */
  dataSourceList: {
    type: Array as PropType<CityGrowDataSource[]>,
    default: () => [
      {
        url: 'http://10.10.130.72:8089/igs/rest/services/Map/深圳市白模/FeatureServer'
      }
    ]
  },
  /**
   * 城市生长颜色区间
   */
  buildingColors: {
    type: Array,
    default: () => {
      return ['rgba(245,33,0,1)', 'rgba(255,121,26,1)', 'rgba(255,164,46,1)', 'rgba(255,209,82,1)']
    }
  },
  /**
   * @description 城市生长进度条默认播放的总时间(单位秒)
   */
  playTime: {
    type: Number,
    default: 30
  },

  /**
   * @description 城市生长进度条日期显示的格式（如'YYYY.M.D'）
   */
  timeFormat: {
    type: String,
    default: 'YYYY.M.D'
  }
}

export const cityGrowEmits = {
  select: option => {
    return isObject(option)
  }
}

export type CityGrowProps = ExtractPropTypes<typeof cityGrowProps>
export type CityGrowEmits = typeof cityGrowEmits
