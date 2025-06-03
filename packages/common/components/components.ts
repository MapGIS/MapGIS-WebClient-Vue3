import type { App, Plugin } from 'vue'

import LayerSelect from './layer/layer-select'
import BasicMeasure from './view/basic-measure'
import FeatureQuery from './query/feature-query'
import Zoom from './view/zoom'
import Screenshot from './view/screenshot'
import BasemapManager from './layer/basemap-manager'
// 🛑🛑🛑 AUTO_IMPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [
  LayerSelect,
  BasicMeasure,
  FeatureQuery,
  Zoom,
  Screenshot,
  BasemapManager
  // 🛑🛑🛑 AUTO_COMPONENTS_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
]

const install = (app: App, options = {}) => {
  if (app[INSTALLED_KEY]) return
  app[INSTALLED_KEY] = true

  components.forEach(component => {
    app.use(component, options)
  })
}

if (typeof window !== 'undefined' && (window as any).Vue) {
  ;(window as any).MapGISUIComponents = install
}

export {
  LayerSelect,
  BasicMeasure,
  FeatureQuery,
  Zoom,
  Screenshot,
  BasemapManager
  // 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
  // prettier-ignore
}

export default {
  install
}
