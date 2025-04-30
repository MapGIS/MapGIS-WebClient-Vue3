import MapGISMapboxGLComponents from '@mapgis/webclient-vue3-mapboxgl-components'

import { version } from './package.json'

export * from '@mapgis/webclient-vue3-mapboxgl-components'

export default {
  ...MapGISMapboxGLComponents,
  version
}
