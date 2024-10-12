import { defineConfig } from 'vitepress'
import { containerPreview, componentPreview } from '@vitepress-demo-preview/plugin'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'MapGIS Components Library A',
  description: 'MapGIS Components Library A by Vue3 + TS',
  base: '/mapgis-components-liba-docs/',
  themeConfig: {
    logo: '/logo.png',
    search: {
      provider: 'local'
    },
    footer: {
      copyright: 'MIT Licensed | Copyright © 2024-present MapGIS'
    },
    nav: [
      {
        text: '组件',
        link: '/zh/api/guide/quick-start'
      }
    ],
    sidebar: {
      '/zh/api': [
        {
          text: '开发指南',
          collapsed: false,
          items: [
            {
              text: '介绍',
              link: '/zh/api/guide/introduction'
            },
            {
              text: '安装',
              link: '/zh/api/guide/install'
            },
            {
              text: '快速上手',
              link: '/zh/api/guide/quick-start'
            }
          ]
        },
        {
          text: '组件',
          collapsed: false,
          items: [
            {
              text: 'Aaa',
              link: '/zh/api/components/aaa'
            },
            {
              text: 'Ddd',
              link: '/zh/api/components/ddd'
            },
            {
              text: 'Ddd子组件',
              collapsed: false,
              items: [
                {
                  text: 'Uuu',
                  link: '/zh/api/components/uuu'
                },
                {
                  text: 'Vvv',
                  link: '/zh/api/components/vvv'
                }
              ]
            }
          ]
        },
        {
          text: '其它',
          collapsed: false,
          items: [
            {
              text: '更新日志',
              link: '/zh/api/other/change-log'
            },
            {
              text: '常见问题',
              link: '/zh/api/other/faq'
            }
          ]
        }
      ]
    }
  },
  markdown: {
    config: md => {
      md.use(containerPreview)
      md.use(componentPreview)
    }
  }
})
