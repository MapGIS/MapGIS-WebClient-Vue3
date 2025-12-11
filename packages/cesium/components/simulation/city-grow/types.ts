import { definePropType } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export interface CityGrowDataSource {
  serviceUrl: string // 服务地址
  tokenKey?: number // 令牌字段名
  tokenValue?: string // 令牌值
  tokenAttachType?: string // 令牌位置，可取值url（查询参数）、header（请求头）
}

export const cityGrowProps = {
  /**
   * 数据源
   */
  dataSource: {
    type: definePropType<CityGrowDataSource>(Object)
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
   * @description 城市生长进度条日期显示的格式（如'YYYY.MM.DD'）
   */
  timeFormat: {
    type: String,
    default: 'YYYY.MM.DD'
  }
}

export const cityGrowEmits = {}

export type CityGrowProps = ExtractPropTypes<typeof cityGrowProps>
export type CityGrowEmits = typeof cityGrowEmits
