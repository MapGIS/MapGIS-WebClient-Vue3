import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes, PropType } from 'vue'

export type UnitType = 'imperial' | 'metric' | 'nautical'

export enum ScaleUnitEnum {
  Meters = 'm',
  Kilometers = 'km',
  Miles = 'mi',
  Feet = 'ft',
  NauticalMiles = 'nm'
}

export const scaleProps = {
  /**
   *@description 比例尺最大宽度(像素单位px)
   */
  maxWidth: {
    type: Number,
    default: 100
  },
  /**
   * @description 单位，imperial:英制,mi(英里),ft(英尺);metric:公制,km(千米),m(米);nautical:海里制,nm(海里)
   */
  unit: {
    type: String as PropType<UnitType>,
    default: 'metric'
  }
}

export const scaleEmits = {}

export type ScaleProps = ExtractPropTypes<typeof scaleProps>
export type ScaleEmits = typeof scaleEmits
