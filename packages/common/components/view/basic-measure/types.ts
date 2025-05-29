import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export interface MeasureUnitOption {
  label: string
  value: string
}

export interface MeasureItem {
  id: string
  label: string
  icon: string
  unit: string
  unitOptions: Array<MeasureUnitOption>
  action: Function
}

export const basicMeasureProps = {
  /**
   * @description 测量功能项，[{id,label,icon,unit,action}]
   */
  measureItems: {
    type: Array as PropType<MeasureItem[]>,
    default: undefined
  },
  /**
   * @description 绘制样式
   */
  style: {
    type: Object,
    default: () => ({
      lineStyle: 'solid', // 线样式
      lineColor: 'rgba(24, 144, 255, 1)', // 线颜色
      lineWidth: 2, // 线宽度
      fillColor: 'rgba(24, 144, 255, 0.3)' // 面填充颜色
    })
  }
}

export const basicMeasureEmits = {}

export type BasicMeasureProps = ExtractPropTypes<typeof basicMeasureProps>
export type BasicMeasureEmits = typeof basicMeasureEmits
