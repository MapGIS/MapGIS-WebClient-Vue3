import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'
import { basicMeasureProps, basicMeasureEmits } from '@mapgis/webclient-vue3-common-components'

export const sceneMeasureProps = {
  ...basicMeasureProps,
  /**
   * @description 是否显示实时量算结果(贴地长度、贴地面积、三角、坡向、方位角、夹角量算)
   */
  showRuntimeResult: {
    type: Boolean,
    default: false
  },
  /**
   * @description 是否显示多个量算结果
   */
  isMultiple: {
    type: Boolean,
    default: false
  }
}

export const sceneMeasureEmits = { ...basicMeasureEmits }

export type SceneMeasureProps = ExtractPropTypes<typeof sceneMeasureProps>
export type SceneMeasureEmits = typeof sceneMeasureEmits
