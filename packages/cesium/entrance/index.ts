import MapGISCesiumComponents from '@mapgis/webclient-vue3-cesium-components'

import { version } from './package.json'

export * from '@mapgis/webclient-vue3-cesium-components'

export default {
  ...MapGISCesiumComponents,
  version
}
