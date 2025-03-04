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
    },
    {
      name: '浅暗',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#1f1f1f',
        controlOutline: 'tansparent',
        controlTmpOutline: 'tansparent',
        colorErrorOutline: 'tansparent'
      }
    },
    {
      name: '青绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#389e0d',
        colorTextBase: '#000',
        colorBgBase: '#f6ffed'
      }
    },
    {
      name: '深紫',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#ff0080',
        colorTextBase: '#e0e0ff',
        colorBgBase: 'rgba(16,16,32,0.95)'
      }
    },
    {
      name: '科技',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00FFE0',
        colorTextBase: 'rgba(230,247,255,0.95)',
        colorBgBase: '#000B1A'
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
