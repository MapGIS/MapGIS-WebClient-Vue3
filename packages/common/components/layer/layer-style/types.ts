import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import { SymbolRenderModeEnum } from '@mapgis/webclient-vue3-common-utils'
import type { ExtractPropTypes } from 'vue'

const layerStyleBaseProps = {
  /**
   * @description 图层ID
   * @type String
   */
  layerId: {
    type: String
  },
  /**
   * @description 子图层ID
   * @type String
   */
  sublayerId: {
    type: String
  },
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object
  }
}

const layerStyleThemeBaseProps = {
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object
  },
  /**
   * @description 字段选项列表，形如 [{name: '字段名称', alias: '字段别名', type: ''}]
   */
  fields: {
    type: Array,
    default: () => []
  },
  /**
   * @description 是否采用form包装
   */
  hasFormWrapper: {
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

const layerStyleThemeBaseEmits = {
  /**
   * 渲染器变化
   */
  rendererChange: (payload: { renderer: object; rendererJSON: object }) =>
    isObject(payload) && isObject(payload.renderer) && isObject(payload.rendererJSON)
}

export const layerStyleProps = {
  ...layerStyleBaseProps
}

export const layerStyleEmits = { ...layerStyleThemeBaseEmits }

export type LayerStyleProps = ExtractPropTypes<typeof layerStyleProps>
export type LayerStyleEmits = typeof layerStyleEmits

export const layerStyleSimpleThemeProps = {
  ...layerStyleThemeBaseProps
}

export const layerStyleSimpleThemeEmits = {
  ...layerStyleThemeBaseEmits
}

export type LayerStyleSimpleThemeProps = ExtractPropTypes<typeof layerStyleSimpleThemeProps>
export type LayerStyleSimpleThemeEmits = typeof layerStyleSimpleThemeEmits

export const layerStyleUniqueThemeProps = {
  ...layerStyleThemeBaseProps
}

export const layerStyleUniqueThemeEmits = { ...layerStyleThemeBaseEmits }

export type LayerStyleUniqueThemeProps = ExtractPropTypes<typeof layerStyleUniqueThemeProps>
export type LayerStyleUniqueThemeEmits = typeof layerStyleUniqueThemeEmits

export const layerStyleRangeThemeProps = {
  ...layerStyleThemeBaseProps
}

export const layerStyleRangeThemeEmits = { ...layerStyleThemeBaseEmits }

export type LayerStyleRangeThemeProps = ExtractPropTypes<typeof layerStyleRangeThemeProps>
export type LayerStyleRangeThemeEmits = typeof layerStyleRangeThemeEmits

export const layerStyleGraduatedSymbolThemeProps = {
  ...layerStyleThemeBaseProps
}

export const layerStyleGraduatedSymbolThemeEmits = { ...layerStyleThemeBaseEmits }

export type LayerStyleGraduatedSymbolThemeProps = ExtractPropTypes<typeof layerStyleGraduatedSymbolThemeProps>
export type LayerStyleGraduatedSymbolThemeEmits = typeof layerStyleGraduatedSymbolThemeEmits
