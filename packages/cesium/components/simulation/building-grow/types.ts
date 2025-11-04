import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export interface TreeNode {
  key: string
  parentNode: TreeNode
  title: string
  children: TreeNode[]
}

export interface NodeTimeInfo {
  // 节点的key值(日期时间格式)
  key: string
  // 时间戳
  timestamp: number
}

export const buildingGrowProps = {
  /**
   * @description 单体建筑生长进度条默认播放的总时间(单位秒)
   */
  playTime: {
    type: Number,
    default: 30
  },

  /**
   * @description 单体建筑生长进度条日期显示的格式（如'YYYY.M.D'）
   */
  timeFormat: {
    type: String,
    default: 'YYYY.M.D'
  }
}

export const buildingGrowEmits = {}

export type BuildingGrowProps = ExtractPropTypes<typeof buildingGrowProps>
export type BuildingGrowEmits = typeof buildingGrowEmits
