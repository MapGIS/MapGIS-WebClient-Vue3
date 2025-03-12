import { defineConfig } from 'vitepress'

export const en = defineConfig({
  lang: 'en-US',
  themeConfig: {
    darkModeSwitchLabel: 'Theme',
    darkModeSwitchTitle: 'Switch to Dark Mode',
    docFooter: {
      next: 'Next Page',
      prev: 'Previous Page'
    },
    langMenuLabel: 'Language',
    lastUpdated: {
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium'
      },
      text: 'Last updated on'
    },
    lightModeSwitchTitle: 'Switch to Light Mode',
    outline: {
      label: 'Navigate'
    },
    returnToTopLabel: 'Back to top',
    nav: [],
    sidebar: {}
  }
})
