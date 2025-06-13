import type LayerStyle from './layer-style.vue'
import type SymbolStyle from './symbol-style.vue'
import type SimpleMarkerSymbol from './simple-marker-symbol.vue'
import type SimpleFillSymbol from './simple-fill-symbol.vue'
import type SimpleLineSymbol from './simple-line-symbol.vue'
import type TextSymbol from './text-symbol.vue'
import type MapGISTextSymbol from './annotation-text-symbol.vue'
import type PictureMarkerSymbol from './picture-marker-symbol.vue'
import type PictureFillSymbol from './picture-fill-symbol.vue'
import type Symbol from './symbol.vue'

export type LayerStyleInstance = InstanceType<typeof LayerStyle>
export type SymbolStyleInstance = InstanceType<typeof SymbolStyle>
export type SimpleMarkerSymbolInstance = InstanceType<typeof SimpleMarkerSymbol>
export type SimpleFillSymbolInstance = InstanceType<typeof SimpleFillSymbol>
export type SimpleLineSymbolInstance = InstanceType<typeof SimpleLineSymbol>
export type TextSymbolInstance = InstanceType<typeof TextSymbol>
export type MapGISTextSymbolInstance = InstanceType<typeof MapGISTextSymbol>
export type PictureMarkerSymbolInstance = InstanceType<typeof PictureMarkerSymbol>
export type PictureFillSymbolInstance = InstanceType<typeof PictureFillSymbol>
export type SymbolInstance = InstanceType<typeof Symbol>
