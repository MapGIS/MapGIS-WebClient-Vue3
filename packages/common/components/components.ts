import type { App, Plugin } from 'vue'

import LayerSelect from './layer/layer-select'
import BasicMeasure from './view/basic-measure'
import Zoom from './view/zoom'
import Screenshot from './view/screenshot'
import BasemapManager from './layer/basemap-manager'
import FeatureQuery from './query/feature-query'
import AttributeQuery from './query/attribute-query'
import Scale from './view/scale'
import LayerManager from './layer/layer-manager'
import LayerAttribute from './layer/layer-attribute'
import LayerInfo from './layer/layer-info'
import LayerStyle from './layer/layer-style'
import SymbolStyle from './layer/symbol-style'
import AttributeTable from './query/attribute-table'
import BasicPlotting from './plotting/basic-plotting'
import LabelStyle from './layer/label-style'
import AttributeFilter from './query/attribute-filter'
import AttributeStatistics from './query/attribute-statistics'
import Pick from './query/pick'
import ServiceSelect from './services/service-select'
import AddData from './services/add-data'
// 🛑🛑🛑 AUTO_IMPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [
  LayerSelect,
  BasicMeasure,
  Zoom,
  Screenshot,
  BasemapManager,
  FeatureQuery,
  AttributeQuery,
  Scale,
  LayerManager,
  LayerAttribute,
  LayerInfo,
  LayerStyle,
  SymbolStyle,
  AttributeTable,
  BasicPlotting,
  LabelStyle,
  AttributeFilter,
<<<<<<< packages/common/components/components.ts
  ServiceSelect,
  AddData
=======
  AttributeStatistics,
  Pick
>>>>>>> packages/common/components/components.ts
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
  Zoom,
  Screenshot,
  BasemapManager,
  FeatureQuery,
  AttributeQuery,
  Scale,
  LayerManager,
  LayerAttribute,
  LayerInfo,
  LayerStyle,
  SymbolStyle,
  AttributeTable,
  BasicPlotting,
  LabelStyle,
  AttributeFilter,
<<<<<<< packages/common/components/components.ts
  ServiceSelect,
  AddData
=======
  AttributeStatistics,
  Pick
>>>>>>> packages/common/components/components.ts
  // 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
  // prettier-ignore
}

export default {
  install
}
