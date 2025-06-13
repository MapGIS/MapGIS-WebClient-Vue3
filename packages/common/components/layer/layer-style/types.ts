import type { ExtractPropTypes } from 'vue'

export const layerStyleProps = {}
export const symbolProps = {
  /**
   * @description 符号对象
   * @type SimpleMarkerSymbol | SimpleFillSymbol | SimpleLineSymbol | MapGISTextSymbol | PictureMarkerSymbol | PictureFillSymbol | TextSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const symbolStyleProps = {
  /**
   * @description 符号对象
   * @type Object
   */
  symbol: {
    type: Object,
    default: null
  }
}
export const simpleMarkerSymbolProps = {
  /**
   * @description SimpleMarkerSymbol符号对象
   * @type SimpleMarkerSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const simpleFillSymbolProps = {
  /**
   * @description SimpleFillSymbol符号对象
   * @type SimpleFillSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const simpleLineSymbolProps = {
  /**
   * @description SimpleLineSymbol符号对象
   * @type SimpleLineSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const annotationTextSymbolProps = {
  /**
   * @description MapGISTextSymbol符号对象
   * @type MapGISTextSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const pictureMarkerSymbolProps = {
  /**
   * @description PictureMarkerSymbol符号对象
   * @type PictureMarkerSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const pictureFillSymbolProps = {
  /**
   * @description PictureFillSymbol符号对象
   * @type PictureFillSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}
export const textSymbolProps = {
  /**
   * @description TextSymbol符号对象
   * @type TextSymbol
   */
  symbol: {
    type: Object,
    default: null
  },
  /**
   * @description 是否显示标题
   * @type Boolean
   */
  showTitle: {
    type: Boolean,
    default: false
  }
}

export const layerStyleEmits = {}
export const symbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description 符号对象
     * @type SimpleMarkerSymbol | SimpleFillSymbol | SimpleLineSymbol | MapGISTextSymbol | PictureMarkerSymbol | PictureFillSymbol | TextSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const symbolStyleEmits = {
  /**
   * @description 符号样式改变事件
   * @type styleChanged
   */
  styleChanged: (payload: {
    /**
     * @description 符号样式类型
     * @type String
     */
    symbolStyle: string
    /**
     * @description 符号样式对应的图片Url
     * @type String
     */
    stylePictureUrl: string
    /**
     * @description 是否更新符号
     * @type Boolean
     */
    isChangeSymbol: boolean
  }) => payload,
  /**
   * @description 关闭符号样式组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const simpleMarkerSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description SimpleMarkerSymbol符号对象
     * @type SimpleMarkerSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const simpleFillSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description SimpleFillSymbol符号对象
     * @type SimpleFillSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const simpleLineSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description SimpleLineSymbol符号对象
     * @type SimpleLineSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const annotationTextSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description MapGISTextSymbol符号对象
     * @type MapGISTextSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const pictureMarkerSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description PictureMarkerSymbol符号对象
     * @type PictureMarkerSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const pictureFillSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description PictureFillSymbol符号对象
     * @type PictureFillSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}
export const textSymbolEmits = {
  /**
   * @description 符号改变事件
   * @type symbolChanged
   */
  symbolChanged: (payload: {
    /**
     * @description TextSymbol符号对象
     * @type TextSymbol
     */
    symbol: object
  }) => payload,
  /**
   * @description 关闭符号组件事件
   * @type closed
   */
  closed: (payload: {}) => payload
}

export type LayerStyleProps = ExtractPropTypes<typeof layerStyleProps>
export type SymbolProps = ExtractPropTypes<typeof symbolProps>
export type SymbolStyleProps = ExtractPropTypes<typeof symbolStyleProps>
export type SimpleMarkerSymbolProps = ExtractPropTypes<typeof simpleMarkerSymbolProps>
export type SimpleFillSymbolProps = ExtractPropTypes<typeof simpleFillSymbolProps>
export type SimpleLineSymbolProps = ExtractPropTypes<typeof simpleLineSymbolProps>
export type AnnotationTextSymbolProps = ExtractPropTypes<typeof annotationTextSymbolProps>
export type PictureMarkerSymbolProps = ExtractPropTypes<typeof pictureMarkerSymbolProps>
export type PictureFillSymbolProps = ExtractPropTypes<typeof pictureFillSymbolProps>
export type TextSymbolProps = ExtractPropTypes<typeof textSymbolProps>
export type LayerStyleEmits = typeof layerStyleEmits
export type SymbolEmits = typeof symbolEmits
export type SymbolStyleEmits = typeof symbolStyleEmits
export type SimpleMarkerSymbolEmits = typeof simpleMarkerSymbolEmits
export type SimpleFillSymbolEmits = typeof simpleFillSymbolEmits
export type SimpleLineSymbolEmits = typeof simpleLineSymbolEmits
export type AnnotationTextSymbolEmits = typeof annotationTextSymbolEmits
export type PictureMarkerSymbolEmits = typeof pictureMarkerSymbolEmits
export type PictureFillSymbolEmits = typeof pictureFillSymbolEmits
export type TextSymbolEmits = typeof textSymbolEmits
