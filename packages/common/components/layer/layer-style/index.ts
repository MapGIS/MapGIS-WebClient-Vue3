import { withInstall } from '@mapgis/webclient-vue3-ui-utils'
import LayerStyle from './layer-style.vue'
import SymbolStyle from './symbol-style.vue'
import SimpleMarkerSymbol from './simple-marker-symbol.vue'
import SimpleFillSymbol from './simple-fill-symbol.vue'
import SimpleLineSymbol from './simple-line-symbol.vue'
import TextSymbol from './text-symbol.vue'
import MapGISTextSymbol from './annotation-text-symbol.vue'
import PictureMarkerSymbol from './picture-marker-symbol.vue'
import PictureFillSymbol from './picture-fill-symbol.vue'
import Symbol from './symbol.vue'

export default withInstall(LayerStyle, {
  SymbolStyle,
  SimpleMarkerSymbol,
  SimpleFillSymbol,
  SimpleLineSymbol,
  TextSymbol,
  MapGISTextSymbol,
  PictureMarkerSymbol,
  PictureFillSymbol,
  Symbol
})

export * from './types'
export * from './use-layer-style'
export * from './use-symbol-style'
export * from './use-simple-marker-symbol'
export * from './use-simple-fill-symbol'
export * from './use-simple-line-symbol'
export * from './use-text-symbol'
export * from './use-annotation-text-symbol'
export * from './use-picture-marker-symbol'
export * from './use-picture-fill-symbol'
export * from './use-symbol'

export type {
  LayerStyleInstance,
  SymbolStyleInstance,
  SimpleMarkerSymbolInstance,
  SimpleFillSymbolInstance,
  SimpleLineSymbolInstance,
  TextSymbolInstance,
  MapGISTextSymbolInstance,
  PictureMarkerSymbolInstance,
  PictureFillSymbolInstance,
  SymbolInstance
} from './instance'
