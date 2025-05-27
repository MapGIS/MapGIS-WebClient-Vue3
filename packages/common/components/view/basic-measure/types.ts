import type { ExtractPropTypes, PropType } from 'vue'
import type { EngineType } from '@mapgis/webclient-vue3-common-utils'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

export interface UnitOption {
  label: string
  value: string
}

export interface MeasureItem {
  id: string
  label: string
  icon: string
  unit: string
  unitOptions: Array<UnitOption>
  action: Function
}

export const basicMeasureProps = {
  /**
   * @description 当前引擎类型,cesium|mapboxgl|leaflet
   */
  engine: {
    type: String as PropType<EngineType>,
    default: EngineEnum.Cesium
  },
  /**
   * @description 测量功能项,[{id,label,icon,unit,action}]
   */
  measureItems: {
    type: Array as PropType<MeasureItem[]>,
    default: undefined
  },
  /**
   * @description 扩展测量功能项,[{id,label,icon,unit,action}]
   */
  extensions: {
    type: Array as PropType<MeasureItem[]>,
    default: undefined
  },
  /**
   * @description 绘制样式
   */
  style: {
    type: Object,
    default: () => ({
      fontFamily: '华文行楷', // 字体名
      fontSize: 14, // 字体大小
      textColor: '#FF0066', // 字体颜色
      lineStyle: 'solid', // 线样式
      lineColor: '#FF0000', // 线颜色
      lineWidth: 2, // 线宽度
      fillColor: '#FFFF0080' // 面填充颜色
    })
  }
}

export const basicMeasureEmits = {}

export type BasicMeasureProps = ExtractPropTypes<typeof basicMeasureProps>
export type BasicMeasureEmits = typeof basicMeasureEmits
