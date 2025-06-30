import { isString, isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export const defaultMeasureStyle = {
  lineStyle: 'solid', // 线样式
  lineColor: 'rgba(24, 144, 255, 1)', // 线颜色
  lineWidth: 2, // 线宽度
  fillColor: 'rgba(24, 144, 255, 0.3)' // 面填充颜色
}
export interface MeasureUnitOption {
  label: string
  value: string
}

export interface MeasureItem {
  id: string
  label?: string
  icon?: string
  unit?: string
  unitOptions?: Array<MeasureUnitOption>
  action?: Function
}

export const basicMeasureProps = {
  /**
   * @description 测量功能项，[{id,label,icon,unit,action}]
   */
  measureItems: {
    type: Array as PropType<MeasureItem[]>
  },
  /**
   * @description 绘制样式
   */
  measureStyle: {
    type: Object,
    default: () => ({
      ...defaultMeasureStyle
    })
  },
  /**
   * @description 是否开启连续绘制
   */
  continueDrawing: {
    type: Boolean,
    default: true
  }
}

export const basicMeasureEmits = {
  // 样式变化，扩展量算里的样式也需同步更新，目前cesium的量算不是用的草图编辑
  styleChange: (style: object) => isObject(style),
  // 量算功能项变化，扩展量算可能会基于这个增加特定的配置
  itemChange: (itemId: string, item: MeasureItem) => isString(itemId) && isObject(item),
  // 单位变化
  unitChange: (unit: string, option: MeasureUnitOption) => isString(unit) && isObject(option),
  // 抛出清除事件，点击清除按钮，需要同步清除扩展量算绘制内容
  clear: () => true
}

export type BasicMeasureProps = ExtractPropTypes<typeof basicMeasureProps>
export type BasicMeasureEmits = typeof basicMeasureEmits
