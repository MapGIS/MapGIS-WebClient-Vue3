import { defineConfig } from 'vitepress'
import { containerPreview, componentPreview } from '@vitepress-demo-preview/plugin'
import { search as zhSearch } from './zh.mts'

// https://vitepress.dev/reference/site-config
export const shared = defineConfig({
  title: 'MapGIS Components Library A',
  description: 'MapGIS Components Library A by Vue3 + TS',
  base: '/mapgis-components-liba-docs/',
  themeConfig: {
    i18nRouting: true,
    logo: '/logo.png',
    search: {
      options: {
        locales: {
          ...zhSearch
        }
      },
      provider: 'local'
    },
    footer: {
      copyright: 'MIT Licensed | Copyright © 2024-present MapGIS'
    }
  },
  markdown: {
    config: md => {
      md.use(containerPreview)
      md.use(componentPreview)
    }
  }
})
