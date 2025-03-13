import MapGISMapboxGLComponents from '@mapgis/client-vue-mapboxgl-components'

import { version } from './package.json'

export * from '@mapgis/client-vue-mapboxgl-components'

export default {
  ...MapGISMapboxGLComponents,
  version
}
