/** @type { import('@storybook/vue3').Preview } */
import { computed, watch } from 'vue'
import { setup } from '@storybook/vue3'
import '@mapgis/webclient-common'
import Antd, { theme as antdTheme } from 'ant-design-vue'
import MapGISUIComponents, { registerTokenToCSSVar } from '@mapgis/webclient-vue3-ui'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common'
import { WebScene } from '@mapgis/webclient-vue3-cesium'
import { WebMap } from '@mapgis/webclient-vue3-mapboxgl'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/webclient-vue3-ui/dist/index.css'
import '@mapgis/webclient-vue3-common/dist/index.css'
import '@mapgis/webclient-vue3-cesium/dist/index.css'
import '@mapgis/webclient-vue3-mapboxgl/dist/index.css'

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCommonComponents)
  app.use(WebScene)
  app.use(WebMap)
})

// 全局装饰器：用 ThemeProvider 包裹所有 Stories
const withThemeProvider = (story, context) => ({
  components: { story },
  setup() {
    const { darkAlgorithm, defaultAlgorithm } = antdTheme
    const { token } = antdTheme.useToken()

    const themeConfig = computed(() => {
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
              controlOutline: 'transparent',
              controlTmpOutline: 'transparent',
              colorErrorOutline: 'transparent'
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
    })

    watch(
      () => token.value,
      () => {
        registerTokenToCSSVar(token.value)
      }
    )

    return {
      themeConfig
    }
  },
  template: `
      <a-config-provider :theme="themeConfig">
        <mapgis-theme-provider>
          <story />
        </mapgis-theme-provider>
      </a-config-provider>
    `
})

const preview = {
  decorators: [withThemeProvider],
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
    },
    options: {
      storySort: {
        order: ['视图', '图层', '查询', '标绘', '分析']
      }
    }
  }
}

export default preview
