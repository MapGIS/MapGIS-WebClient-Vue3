import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import { basicMeasureProps, basicMeasureEmits } from '../../../../common/components/view/basic-measure/types'

export const sceneMeasureProps = {
  ...basicMeasureProps,
  /**
   * @description 实时量算，仅贴地距离和贴地面积量算有效，会在绘制过程中实时计算结果
   */
  realtime: {
    type: Boolean,
    default: false
  },
  /**
   * @description 显示多次量算结果(仅贴地距离、贴地面积、三角、坡度、方位角、角度量算有效)，当开启连续量算时生效
   */
  multiple: {
    type: Boolean,
    default: false
  }
}

export const sceneMeasureEmits = { ...basicMeasureEmits }

export type SceneMeasureProps = ExtractPropTypes<typeof sceneMeasureProps>
export type SceneMeasureEmits = typeof sceneMeasureEmits
