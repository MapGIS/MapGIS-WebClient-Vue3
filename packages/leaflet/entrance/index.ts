import MapGISLeafletComponents from '@mapgis/webclient-vue3-leaflet-components'

import { version } from './package.json'

export * from '@mapgis/webclient-vue3-leaflet-components'

export default {
  ...MapGISLeafletComponents,
  version
}
