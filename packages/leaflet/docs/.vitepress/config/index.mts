import { defineConfigWithTheme } from 'vitepress'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import { normalizePath } from 'vite'
import serveStatic from 'serve-static'
import path from 'path'

import { en } from './en.mts'
import { shared } from './shared.mts'
import { zh } from './zh.mts'

export default defineConfigWithTheme({
  ...shared,
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/',
      ...zh
    },
    en: {
      label: 'English',
      lang: 'en',
      link: '/en/',
      ...en
    }
  },
  vite: {
    define: {
      MAPGIS_BASE_URL: JSON.stringify(shared.base || './')
    },
    plugins: [
      {
        name: 'multi-static-dirs',
        configureServer(server) {
          const base = server.config.base || '/'

          const staticDirs = [
            path.resolve(__dirname, '../../public'),
            path.resolve(__dirname, '../../../examples/public')
          ]

          staticDirs.forEach(dir => {
            server.middlewares.use(base, serveStatic(dir))
          })
        }
      },
      viteStaticCopy({
        targets: [
          {
            src: normalizePath(path.resolve(__dirname, '../../../examples/public/*')),
            dest: normalizePath(path.resolve(__dirname, '../dist'))
          },
          {
            src: normalizePath(path.resolve(__dirname, '../../public/*')),
            dest: normalizePath(path.resolve(__dirname, '../dist'))
          },
          {
            src: normalizePath(
              path.resolve(
                __dirname,
                '../../../../../node_modules/@mapgis/webclient-common/dist/webclient-common-resource/*'
              )
            ),
            dest: 'webclient-common-resource'
          }
        ],
        silent: false
      })
    ],
    build: {
      chunkSizeWarningLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks: id => {
            if (id.includes('@vue/') || id.includes('/vue/')) return 'vue'
            if (id.includes('ant-design-vue')) {
              return 'antd'
            }
          }
        }
      }
    }
  }
})
