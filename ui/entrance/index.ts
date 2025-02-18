import MapGISComponents from '@mapgis/webclient-vue-ui-components'

import { version } from './package.json'

export * from '@mapgis/webclient-vue-ui-components'

export default {
  ...MapGISComponents,
  version
}
