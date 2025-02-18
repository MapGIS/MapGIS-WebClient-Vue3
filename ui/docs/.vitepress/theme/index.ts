import type { App } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './global.less'
import './table.css'

import { AntDesignContainer } from '@vitepress-demo-preview/component'
import '@vitepress-demo-preview/component/dist/style.css'

import MapGISComponents from '@mapgis/webclient-vue-ui-components'

export default {
  ...DefaultTheme,
  enhanceApp({ app }: { app: App }) {
    app.component('demo-preview', AntDesignContainer)
    app.use(MapGISComponents)
  }
}
