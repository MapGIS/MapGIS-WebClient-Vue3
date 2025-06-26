import type { ExtractPropTypes } from 'vue'

export enum ClassBreakMode {
  ascending = 'ascending',
  descending = 'descending',
  custom = 'custom'
}

export const layerStyleProps = {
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
   * @type WFSLayer | IGSFeatureLayer | GeoJSONLayer | M3DModelCacheLayer | IGSMapImageSublayer | IGSMapImageSublayer | IGSVectorTileSublayer
   */
  layer: {
    type: Object
  }
}

export const rendererBaseProps = {
  /**
   * @description 统一渲染参数对象
   * @type zondy.renderer.SimpleRenderer
   */
  renderer: {
    type: Object,
    default: null
  },
  /**
   * @description 几何类型，不同的几何类型支持的符号类型不同
   * @type String
   */
  geometryType: {
    type: String,
    default: null
  }
}

export const simpleRendererProps = { ...rendererBaseProps }

export const uniqueValueRendererProps = { ...rendererBaseProps }

export const classBreakRendererProps = {
  ...rendererBaseProps,
  /**
   * @description 分段模式
   * @type String
   */
  classBreakMode: {
    type: String,
    default: ClassBreakMode.custom
  },
  /**
   * @description 分段间隔数
   * @type Number
   * @default 1000
   */
  classBreakStep: {
    type: Number,
    default: 1000
  },
  /**
   * @description 分段长度
   * @type Number
   * @default 4
   */
  classBreakLength: {
    type: Number,
    default: 4
  }
}

export const layerStyleEmits = {}
export const rendererBaseEmits = {
  /**
   * @description 专题图改变事件
   * @type change
   */
  change: (payload: { renderer: any }) => payload
}
export const simpleRendererEmits = {
  ...rendererBaseEmits
}
export const uniqueValueRendererEmits = {
  ...rendererBaseEmits
}
export const classBreakRendererEmits = {
  ...rendererBaseEmits,
  classBreakModeChange: (payload: {
    renderer: any
    classBreakMode: string
    classBreakLength: number
    classBreakStep: number
  }) => payload
}

export type LayerStyleProps = ExtractPropTypes<typeof layerStyleProps>
export type SimpleRendererProps = ExtractPropTypes<typeof simpleRendererProps>
export type UniqueValueRendererProps = ExtractPropTypes<typeof uniqueValueRendererProps>
export type ClassBreakRendererProps = ExtractPropTypes<typeof classBreakRendererProps>
export type LayerStyleEmits = typeof layerStyleEmits
export type SimpleRendererEmits = typeof simpleRendererEmits
export type UniqueValueRendererEmits = typeof uniqueValueRendererEmits
export type ClassBreakRendererEmits = typeof classBreakRendererEmits
