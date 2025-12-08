import type { App, Component } from 'vue'
import { h, defineComponent, shallowRef, onMounted, computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'

import * as Cesium from '@mapgis/cesium'
globalThis.Cesium = Cesium

import { AntDesignContainer } from '@vitepress-demo-preview/component'
import { theme as antdTheme } from 'ant-design-vue'

import './global.less'
import './table.css'
import './palette.less'
import '@vitepress-demo-preview/component/dist/style.css'
import 'ant-design-vue/dist/reset.css'
import '@mapgis/cesium/Build/Cesium/Widgets/widgets.css'

AntDesignContainer.inheritAttrs = false

export default {
  extends: DefaultTheme,
  async enhanceApp({ app }: { app: App }) {
    if (import.meta.env.SSR) return

    app.component('demo-preview', AntDesignContainer)

    await import('@mapgis/webclient-common')
    const Antd = (await import('ant-design-vue')).default
    const MapGISUIComponents = (await import('@mapgis/webclient-vue3-ui-components')).default
    const MapGISCommonComponents = (await import('@mapgis/webclient-vue3-common-components')).default
    const WebScene = (await import('@mapgis/webclient-vue3-cesium-components')).WebScene
    const ModelSetting = (await import('@mapgis/webclient-vue3-cesium-components')).ModelSetting
    const ModelStretch = (await import('@mapgis/webclient-vue3-cesium-components')).ModelStretch
    const ModelTransform = (await import('@mapgis/webclient-vue3-cesium-components')).ModelTransform
    const MapboxGLWebMap = (await import('@mapgis/webclient-vue3-mapboxgl-components')).WebMap
    const LeafletWebMap = (await import('@mapgis/webclient-vue3-leaflet-components')).WebMap

    app.use(Antd)
    app.use(MapGISUIComponents)
    app.use(MapGISCommonComponents)
    app.use(WebScene)
    app.use(ModelSetting)
    app.use(ModelStretch)
    app.use(ModelTransform)
    app.use(MapboxGLWebMap)
    app.use(LeafletWebMap)

    if (typeof window !== 'undefined') {
      // 需要提前加载该脚本，因为services.js需要用到
      await loadScript(import.meta.env.BASE_URL + 'configs/servers.js')
      await Promise.all([
        loadScript(import.meta.env.BASE_URL + 'js/util.js'),
        loadScript(import.meta.env.BASE_URL + 'configs/services.js')
      ])
    }
  },
  Layout: defineComponent({
    setup() {
      const { isDark } = useData()
      const AntConfigProviderContent = shallowRef<Component | null>(null)
      const ThemeProviderContent = shallowRef<Component | null>(null)

      onMounted(async () => {
        const [{ ThemeProvider }, { ConfigProvider }] = await Promise.all([
          import('@mapgis/webclient-vue3-ui-components'),
          import('ant-design-vue')
        ])

        ThemeProviderContent.value = ThemeProvider
        AntConfigProviderContent.value = ConfigProvider
      })

      const { darkAlgorithm, defaultAlgorithm } = antdTheme
      const themeConfig = computed(() =>
        isDark.value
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
      )

      return () =>
        h(DefaultTheme.Layout, null, {
          'layout-top': () => {
            if (!AntConfigProviderContent.value || !ThemeProviderContent.value) return null

            return h(
              AntConfigProviderContent.value,
              {
                theme: {
                  ...themeConfig.value
                }
              },
              () => h(ThemeProviderContent.value)
            )
          }
        })
    }
  })
}

function loadScript(src) {
  return new Promise(resolve => {
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    document.head.appendChild(script)
  })
}

function loadStyle(href) {
  return new Promise(resolve => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.onload = resolve
    document.head.appendChild(link)
  })
}
