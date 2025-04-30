import type { App, Component } from 'vue'
import { h, defineComponent, shallowRef, onMounted, computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import './global.less'
import './table.css'
import './palette.less'

import { AntDesignContainer } from '@vitepress-demo-preview/component'
import '@vitepress-demo-preview/component/dist/style.css'

import { theme as antdTheme } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

export default {
  extends: DefaultTheme,
  async enhanceApp({ app }: { app: App }) {
    if (import.meta.env.SSR) return

    app.component('demo-preview', AntDesignContainer)

    const Antd = (await import('ant-design-vue')).default
    const MapGISUIComponents = (await import('@mapgis/webclient-vue3-ui-components')).default
    const MapGISLeafletComponents = (await import('@mapgis/webclient-vue3-leaflet-components')).default

    app.use(Antd)
    app.use(MapGISUIComponents)
    app.use(MapGISLeafletComponents)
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
