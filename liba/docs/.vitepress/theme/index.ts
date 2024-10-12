import type { App } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './global.less'

import MapGISComponents from '@mapgis/components-liba-components'

export default {
  ...DefaultTheme,
  enhanceApp({ app }: { app: App }) {
    app.use(MapGISComponents)
  }
}
