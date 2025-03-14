import { defineConfig } from 'vitepress'
import { containerPreview, componentPreview } from '@vitepress-demo-preview/plugin'
import { search as zhSearch } from './zh.mts'
import container from 'markdown-it-container'

// https://vitepress.dev/reference/site-config
export const shared = defineConfig({
  title: 'MapGIS Client Vue MapboxGL',
  description: 'MapGIS Client Vue MapboxGL by Vue3 + TS',
  base: '/mapgis-client-vue-mapboxgl-docs/',
  head: [['link', { rel: 'icon', href: '/mapgis-client-vue-mapboxgl-docs/favicon.ico' }]],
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
      md.use(containerPreview, { clientOnly: true })
      md.use(componentPreview, { clientOnly: true })
      md.use(container, 'api', {
        validate: params => params.trim() === 'api',
        render: (tokens, idx) => {
          return tokens[idx].nesting === 1 ? '<section class="api-container">' : '</section>'
        }
      })
    }
  }
})
