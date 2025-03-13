import MapGISLeafletComponents from '@mapgis/client-vue-leaflet-components'

import { version } from './package.json'

export * from '@mapgis/client-vue-leaflet-components'

export default {
  ...MapGISLeafletComponents,
  version
}
