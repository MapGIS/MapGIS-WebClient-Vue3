import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

const symbolStyleBaseProps = {
  /**
   * @description 符号对象或符号JSON对象
   */
  symbol: {
    type: Object,
    default: () => ({})
  },
  /**
   * @description 是否采用form包装
   */
  hasFormWrapper: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否启用符号类型切换
   */
  typeSwitchEnabled: {
    type: Boolean,
    default: true
  }
}

const symbolStyleBaseEmits = {
  /**
   * 符号样式变化
   */
  change: (payload: { symbol: object; symbolJSON: object }) =>
    isObject(payload) && isObject(payload.symbol) && isObject(payload.symbolJSON)
}

export const symbolStyleProps = {
  ...symbolStyleBaseProps
}

export const symbolStyleEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleProps = ExtractPropTypes<typeof symbolStyleProps>
export type SymbolStyleEmits = typeof symbolStyleEmits

export const symbolStyleMarkerProps = {
  ...symbolStyleBaseProps
}

export const symbolStyleMarkerEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleMarkerProps = ExtractPropTypes<typeof symbolStyleMarkerProps>
export type SymbolStyleMarkerEmits = typeof symbolStyleMarkerEmits

export const symbolStyleLineProps = {
  ...symbolStyleBaseProps
}

export const symbolStyleLineEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleLineProps = ExtractPropTypes<typeof symbolStyleLineProps>
export type SymbolStyleLineEmits = typeof symbolStyleLineEmits

export const symbolStyleFillProps = {
  ...symbolStyleBaseProps
}

export const symbolStyleFillEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleFillProps = ExtractPropTypes<typeof symbolStyleFillProps>
export type SymbolStyleFillEmits = typeof symbolStyleFillEmits

export const symbolStyleTextProps = {
  ...symbolStyleBaseProps
}

export const symbolStyleTextEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleTextProps = ExtractPropTypes<typeof symbolStyleTextProps>
export type SymbolStyleTextEmits = typeof symbolStyleTextEmits
