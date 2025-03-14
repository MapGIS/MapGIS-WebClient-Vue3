/** @type { import('@storybook/vue3').Preview } */
import { setup } from '@storybook/vue3'
import '@mapgis/webclient-common'
import '@mapgis/webclient-cesium-plugin'
import Antd from 'ant-design-vue'
import MapGISUIComponents, { ThemeProvider } from '@mapgis/client-vue-ui'
import MapGISCesiumComponents from '@mapgis/client-vue-cesium'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/client-vue-ui/dist/index.css'
import '@mapgis/client-vue-cesium/dist/index.css'

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCesiumComponents)
})

// 全局装饰器：用 ThemeProvider 包裹所有 Stories
export const decorators = [
  story => ({
    components: { ThemeProvider, story },
    template: '<ThemeProvider><story /></ThemeProvider>'
  })
]

const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    }
  }
}

export default preview
