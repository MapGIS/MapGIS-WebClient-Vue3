/** @type { import('@storybook/vue3').Preview } */
import { setup } from '@storybook/vue3'
import '@mapgis/webclient-common'
import '@mapgis/webclient-cesium-plugin'
import Antd, { theme as antdTheme } from 'ant-design-vue'
import MapGISUIComponents, { ThemeProvider } from '@mapgis/client-vue-ui'
import MapGISCesiumComponents from '@mapgis/client-vue-cesium'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/client-vue-ui/dist/index.css'
import '@mapgis/client-vue-cesium/dist/index.css'

const { darkAlgorithm, defaultAlgorithm } = antdTheme

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCesiumComponents)
})

// 全局装饰器：用 ThemeProvider 包裹所有 Stories
export const decorators = [
  (story, context) => ({
    components: { story },
    computed: {
      themeConfig() {
        return context.globals.backgrounds?.value === '#333333'
          ? {
              algorithm: darkAlgorithm,
              token: {
                colorPrimary: '#1677ff',
                colorTextBase: '#fff',
                colorBgBase: '#1f1f1fa0',
                colorBgLayout: '#1f1f1fa0',
                colorBgContainer: '#333333a0',
                colorBgElevated: '#3e3e3ea0',
                colorBgSpotlight: '#616161a0',
                controlOutline: 'tansparent',
                controlTmpOutline: 'tansparent',
                colorErrorOutline: 'tansparent'
              }
            }
          : {
              algorithm: defaultAlgorithm,
              token: {
                colorPrimary: '#1677ff',
                colorTextBase: '#000',
                colorBgBase: '#ffffffa0',
                colorBgLayout: '#f5f5f5a0',
                colorBgContainer: '#ffffffa0',
                colorBgElevated: '#ffffffa0',
                colorBgSpotlight: '#000000a0'
              }
            }
      }
    },
    template: '<AConfigProvider :theme="themeConfig"><ThemeProvider><story /></ThemeProvider></AConfigProvider>'
  })
]

const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#F8F8F8' },
        { name: 'dark', value: '#333333' }
      ]
    }
  }
}

export default preview
