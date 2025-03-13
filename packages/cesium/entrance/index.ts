import MapGISCesiumComponents from '@mapgis/client-vue-cesium-components'

import { version } from './package.json'

export * from '@mapgis/client-vue-cesium-components'

export default {
  ...MapGISCesiumComponents,
  version
}
