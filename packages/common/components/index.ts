export * from './layer/layer-select'
export * from './view/basic-measure'
export * from './view/zoom'
export * from './view/screenshot'
export * from './layer/basemap-manager'
export * from './query/feature-query'
export * from './query/attribute-query'
export * from './view/scale'
export * from './layer/layer-manager'
export * from './layer/layer-attribute'
export * from './layer/layer-info'
export * from './layer/layer-style'
export * from './layer/symbol-style'
export * from './query/attribute-table'
export * from './plotting/basic-plotting'
export * from './layer/label-style'
export * from './query/attribute-filter'
export * from './query/attribute-statistics'
export * from './query/pick'
export * from './service/service-select'
export * from './service/add-data'
// 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

export { addLayerByOptions } from '@mapgis/webclient-vue3-common-utils'

import MapGISCommonComponents from './components'

export * from './components'
export default {
  ...MapGISCommonComponents
}
