import { ref, reactive } from 'vue'
import { defineStore } from 'pinia'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'
import { theme as antdTheme } from 'ant-design-vue'
import tinycolor from 'tinycolor2'

export const useAppStore = defineStore('app', () => {
  const themeList = reactive([
    {
      name: '浅色',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#000',
        colorBgBase: '#ffffff',
        colorBgLayout: '#f5f5f5',
        colorBgContainer: '#ffffff',
        colorBgElevated: '#ffffff',
        colorBgSpotlight: '#000000'
      }
    },
    {
      name: '暗色',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#000000',
        colorBgLayout: '#000000',
        colorBgContainer: '#141414',
        colorBgElevated: '#1f1f1f',
        colorBgSpotlight: '#424242'
      }
    },
    {
      name: '浅暗',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#1f1f1f',
        colorBgLayout: '#1f1f1f',
        colorBgContainer: '#333333',
        colorBgElevated: '#3e3e3e',
        colorBgSpotlight: '#616161',
        controlOutline: 'transparent',
        controlTmpOutline: 'transparent',
        colorErrorOutline: 'transparent'
      }
    },
    {
      name: '科技',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00cbf0',
        colorTextBase: '#fff',
        colorBgBase: '#0a1a2b',
        colorBgLayout: '#0a1a2b',
        colorBgContainer: '#122e4c',
        colorBgElevated: '#16385d',
        colorBgSpotlight: '#235b97'
      }
    },

    {
      name: '深海',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00ffe0',
        colorTextBase: '#e6f7ff',
        colorBgBase: '#000b1a',
        colorBgLayout: '#000b1a',
        colorBgContainer: '#001c43',
        colorBgElevated: '#002557',
        colorBgSpotlight: '#00439f'
      }
    },
    {
      name: '碧绿',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00eded',
        colorTextBase: '#FFFFFF',
        colorBgBase: '#003333',
        colorBgLayout: '#004444',
        colorBgContainer: '#005555',
        colorBgElevated: '#006666',
        colorBgSpotlight: '#007777'
      }
    },
    {
      name: '深紫',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#ff0080',
        colorTextBase: '#e0e0ff',
        colorBgBase: '#101020',
        colorBgLayout: '#101020',
        colorBgContainer: '#1e1e3b',
        colorBgElevated: '#242449',
        colorBgSpotlight: '#3c3c78'
      }
    },
    {
      name: '蓝绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#3aa0a8',
        colorTextBase: '#000',
        colorBgBase: '#f5fcfd',
        colorBgLayout: '#e4f7fa',
        colorBgContainer: '#f5fcfd',
        colorBgElevated: '#f5fcfd',
        colorBgSpotlight: '#000000'
      }
    },
    {
      name: '青绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#389e0d',
        colorTextBase: '#000',
        colorBgBase: '#f6ffed',
        colorBgLayout: '#ecffd9',
        colorBgContainer: '#f6ffed',
        colorBgElevated: '#f6ffed',
        colorBgSpotlight: '#000000'
      }
    }
  ])

  const { darkAlgorithm, defaultAlgorithm } = antdTheme
  const themeConfig = reactive<ThemeConfig>({})
  const isDarkAlgorithm = ref(Boolean(localStorage.getItem('isDarkAlgorithm') || 'false'))
  const themeOpacity = ref(Number(localStorage.getItem('themeOpacity') || '0.85'))
  const themeIndex = ref(Number(localStorage.getItem('themeIndex') || '2'))

  const toggleTheme = theme => {
    isDarkAlgorithm.value = theme.isDarkAlgorithm
    if (!theme.isDarkAlgorithm) {
      themeConfig.algorithm = defaultAlgorithm
    } else {
      themeConfig.algorithm = darkAlgorithm
    }

    themeConfig.token = { ...theme.token }

    toggleThemeOpacity(theme, themeOpacity.value)

    localStorage.setItem('isDarkAlgorithm', isDarkAlgorithm.value.toString())
    localStorage.setItem('themeIndex', themeIndex.value.toString())
  }

  const toggleAlgorithm = algorithm => {
    isDarkAlgorithm.value = algorithm
    if (!algorithm) {
      themeConfig.algorithm = defaultAlgorithm
    } else {
      themeConfig.algorithm = darkAlgorithm
    }

    localStorage.setItem('isDarkAlgorithm', isDarkAlgorithm.value.toString())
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

  const toggleThemeOpacity = (theme, opacity: number) => {
    if (themeConfig.token) {
      themeOpacity.value = opacity

      themeConfig.token = {
        ...theme.token,
        colorBgBase: tinycolor(theme.token.colorBgBase).setAlpha(opacity).toHex8String(),
        colorBgLayout: tinycolor(theme.token.colorBgLayout).setAlpha(opacity).toHex8String(),
        colorBgContainer: tinycolor(theme.token.colorBgContainer).setAlpha(opacity).toHex8String(),
        colorBgElevated: tinycolor(theme.token.colorBgElevated).setAlpha(opacity).toHex8String(),
        colorBgSpotlight: tinycolor(theme.token.colorBgSpotlight).setAlpha(opacity).toHex8String()
      }

      localStorage.setItem('themeOpacity', themeOpacity.value.toString())
    }
  }

  toggleTheme(themeList[themeIndex.value])

  return {
    theme: themeConfig,
    themeList,
    themeOpacity,
    themeIndex,
    isDarkAlgorithm,
    toggleAlgorithm,
    toggleTheme,
    toggleColorPrimary,
    toggleColorTextBase,
    toggleColorBgBase,
    toggleThemeOpacity
  }
})
