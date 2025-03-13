/** @type { import('@storybook/vue3').Preview } */
import { setup } from '@storybook/vue3'
import Antd from 'ant-design-vue'
import MapGISUIComponents, { ThemeProvider } from '@mapgis/client-vue-ui'
import MapGISMapboxGLComponents from '@mapgis/client-vue-mapboxgl'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/client-vue-ui/dist/index.css'
import '@mapgis/client-vue-mapboxgl/dist/index.css'

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISMapboxGLComponents)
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
