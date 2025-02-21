import { ref, reactive } from 'vue'
import { defineStore } from 'pinia'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'
import { theme as antdTheme } from 'ant-design-vue/es'

export const useAppStore = defineStore('app', () => {
  const themeList = reactive([
    {
      name: '浅色',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#000',
        colorBgBase: '#fff'
      }
    },
    {
      name: '暗色',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#000'
      }
    },
    {
      name: '蓝绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#3aa0a8',
        colorTextBase: '#000',
        colorBgBase: '#f5fcfd'
      }
    },
    {
      name: '安全',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00cbf0',
        colorTextBase: '#fff',
        colorBgBase: '#0a1a2b'
      }
    }
  ])

  const { darkAlgorithm, defaultAlgorithm } = antdTheme
  const themeConfig = reactive<ThemeConfig>({})
  const isDarkAlgorithm = ref(false)

  const toggleTheme = theme => {
    isDarkAlgorithm.value = theme.isDarkAlgorithm
    if (!theme.isDarkAlgorithm) {
      themeConfig.algorithm = defaultAlgorithm
    } else {
      themeConfig.algorithm = darkAlgorithm
    }

    themeConfig.token = { ...theme.token }
  }

  const toggleAlgorithm = algorithm => {
    isDarkAlgorithm.value = algorithm
    if (!algorithm) {
      themeConfig.algorithm = defaultAlgorithm
    } else {
      themeConfig.algorithm = darkAlgorithm
    }
  }

  const toggleColorPrimary = (color: string) => {
    if (themeConfig.token) themeConfig.token.colorPrimary = color
  }

  const toggleColorTextBase = (color: string) => {
    if (themeConfig.token) themeConfig.token.colorTextBase = color
  }

  const toggleColorBgBase = (color: string) => {
    if (themeConfig.token) themeConfig.token.colorBgBase = color
  }

  toggleTheme(themeList[0])

  return {
    theme: themeConfig,
    themeList,
    isDarkAlgorithm,
    toggleAlgorithm,
    toggleTheme,
    toggleColorPrimary,
    toggleColorTextBase,
    toggleColorBgBase
  }
})
