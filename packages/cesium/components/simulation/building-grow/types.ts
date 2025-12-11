import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const buildingGrowProps = {
  /**
   * @description 单体建筑生长进度条默认播放的总时间(单位秒)
   */
  playTime: {
    type: Number,
    default: 30
  },
  /**
   * @description 单体建筑生长进度条日期显示的格式（如'YYYY.MM.DD'）
   */
  timeFormat: {
    type: String,
    default: 'YYYY.MM.DD'
  }
}

export const buildingGrowEmits = {}

export type BuildingGrowProps = ExtractPropTypes<typeof buildingGrowProps>
export type BuildingGrowEmits = typeof buildingGrowEmits
