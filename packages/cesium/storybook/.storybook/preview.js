/** @type { import('@storybook/vue3').Preview } */
import { computed, watch } from 'vue'
import { setup } from '@storybook/vue3'

import '@mapgis/webclient-common'
import * as Cesium from '@mapgis/cesium'
globalThis.Cesium = Cesium
import '@mapgis/webclient-cesium-plugin'

import Antd, { theme as antdTheme } from 'ant-design-vue'
import MapGISUIComponents, { registerTokenToCSSVar } from '@mapgis/webclient-vue3-ui'
import MapGISCommonComponents from '@mapgis/webclient-vue3-common'
import MapGISCesiumComponents from '@mapgis/webclient-vue3-cesium'

import './storybook.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/cesium/Build/Cesium/Widgets/widgets.css'
import '@mapgis/webclient-vue3-ui/dist/index.css'
import '@mapgis/webclient-vue3-common/dist/index.css'
import '@mapgis/webclient-vue3-cesium/dist/index.css'

// 安装组件库
setup(app => {
  app.use(Antd)
  app.use(MapGISUIComponents)
  app.use(MapGISCommonComponents)
  app.use(MapGISCesiumComponents)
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
              colorBgBase: '#1f1f1fd9',
              colorBgLayout: '#1f1f1fd9',
              colorBgContainer: '#333333d9',
              colorBgElevated: '#3e3e3ed9',
              colorBgSpotlight: '#616161d9',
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
              colorBgBase: '#ffffffd9',
              colorBgLayout: '#f5f5f5d9',
              colorBgContainer: '#ffffffd9',
              colorBgElevated: '#ffffffd9',
              colorBgSpotlight: '#000000d9'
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
        order: ['场景', '图层', '三维分析', '地形分析', '模型分析', '特效', '模拟仿真']
      }
    }
  }
}

export default preview
