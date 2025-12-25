import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import { SymbolRenderModeEnum } from '@mapgis/webclient-vue3-common-utils'
import type { ExtractPropTypes } from 'vue'
/**
 * 默认内置的可用的字体列表
 */
export const defaultAvailableFonts = ['微软雅黑', '宋体', '楷体', '黑体', '仿宋']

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
  },
  /**
   * @description 渲染方式，client：客户端渲染，server：服务端渲染
   */
  renderMode: {
    type: String,
    default: SymbolRenderModeEnum.Client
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
  ...symbolStyleBaseProps,
  /**
   * @description 是否显示文字内容
   */
  showText: {
    type: Boolean,
    default: true
  },
  /**
   * @description 是否是精简配置模式，精简模式下只提供常见配置项
   */
  compactMode: {
    type: Boolean,
    default: false
  },
  /**
   * @description 可用的字体列表
   */
  availableFonts: {
    type: Array,
    default: () => {
      return [...defaultAvailableFonts]
    }
  }
}

export const symbolStyleTextEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleTextProps = ExtractPropTypes<typeof symbolStyleTextProps>
export type SymbolStyleTextEmits = typeof symbolStyleTextEmits

export const symbolStyleRendererProps = {
  /**
   * @description 符号对象或符号JSON对象
   */
  symbol: {
    type: Object,
    default: () => ({})
  }
}

export const symbolStyleRendererEmits = {
  ...symbolStyleBaseEmits
}

export type SymbolStyleRendererProps = ExtractPropTypes<typeof symbolStyleRendererProps>
export type SymbolStyleRendererEmits = typeof symbolStyleRendererEmits
