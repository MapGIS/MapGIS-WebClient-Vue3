/** @type { import('@storybook/vue3').Preview } */
import { setup } from '@storybook/vue3'
import Antd from 'ant-design-vue'
import MapGISComponents, { ThemeProvider } from '@mapgis/webclient-vue-ui'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/webclient-vue-ui/dist/index.css'

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISComponents)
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
