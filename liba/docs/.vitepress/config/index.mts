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
  }
})
