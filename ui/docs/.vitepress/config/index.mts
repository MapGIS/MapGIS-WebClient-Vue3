import { defineConfigWithTheme } from 'vitepress'

import { en } from './en.mts'
import { shared } from './shared.mts'
import { zh } from './zh.mts'

export default defineConfigWithTheme({
  ...shared,
  locales: {
    root: {
      label: 'English',
      lang: 'en',
      ...en
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      ...zh
    }
  },
  vite: {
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
