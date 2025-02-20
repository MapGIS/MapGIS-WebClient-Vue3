import type { App } from 'vue'
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './global.less'
import './table.css'

import { AntDesignContainer } from '@vitepress-demo-preview/component'
import '@vitepress-demo-preview/component/dist/style.css'

import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

import MapGISComponents, { ThemeProvider } from '@mapgis/webclient-vue-ui-components'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }: { app: App }) {
    app.component('demo-preview', AntDesignContainer)
    app.use(Antd)
    app.use(MapGISComponents)
  },
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(ThemeProvider)
    })
  }
}
