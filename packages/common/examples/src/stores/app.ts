import { ref, reactive } from 'vue'
import { defineStore } from 'pinia'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'
import { theme as antdTheme } from 'ant-design-vue'

export const useAppStore = defineStore('app', () => {
  const themeList = reactive([
    {
      name: '浅色',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#000',
        colorBgBase: '#ffffffa0',
        colorBgLayout: '#f5f5f5a0',
        colorBgContainer: '#ffffffa0',
        colorBgElevated: '#ffffffa0',
        colorBgSpotlight: '#000000a0'
      }
    },
    {
      name: '暗色',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#000000a0',
        colorBgLayout: '#000000a0',
        colorBgContainer: '#141414a0',
        colorBgElevated: '#1f1f1fa0',
        colorBgSpotlight: '#424242a0'
      }
    },
    {
      name: '蓝绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#3aa0a8',
        colorTextBase: '#000',
        colorBgBase: '#f5fcfda0',
        colorBgLayout: '#e4f7faa0',
        colorBgContainer: '#f5fcfda0',
        colorBgElevated: '#f5fcfda0',
        colorBgSpotlight: '#000000a0'
      }
    },
    {
      name: '安全',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00cbf0',
        colorTextBase: '#fff',
        colorBgBase: '#0a1a2ba0',
        colorBgLayout: '#0a1a2ba0',
        colorBgContainer: '#122e4ca0',
        colorBgElevated: '#16385da0',
        colorBgSpotlight: '#235b97a0'
      }
    },
    {
      name: '浅暗',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#1677ff',
        colorTextBase: '#fff',
        colorBgBase: '#1f1f1fa0',
        colorBgLayout: '#1f1f1fa0',
        colorBgContainer: '#333333a0',
        colorBgElevated: '#3e3e3ea0',
        colorBgSpotlight: '#616161a0',
        controlOutline: 'transparent',
        controlTmpOutline: 'transparent',
        colorErrorOutline: 'transparent'
      }
    },
    {
      name: '青绿',
      isDarkAlgorithm: false,
      token: {
        colorPrimary: '#389e0d',
        colorTextBase: '#000',
        colorBgBase: '#f6ffeda0',
        colorBgLayout: '#ecffd9a0',
        colorBgContainer: '#f6ffeda0',
        colorBgElevated: '#f6ffeda0',
        colorBgSpotlight: '#000000a0'
      }
    },
    {
      name: '深紫',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#ff0080',
        colorTextBase: '#e0e0ff',
        colorBgBase: '#101020a0',
        colorBgLayout: '#101020a0',
        colorBgContainer: '#1e1e3ba0',
        colorBgElevated: '#242449a0',
        colorBgSpotlight: '#3c3c78a0'
      }
    },
    {
      name: '科技',
      isDarkAlgorithm: true,
      token: {
        colorPrimary: '#00FFE0',
        colorTextBase: '#e6f7ff',
        colorBgBase: '#000b1aa0',
        colorBgLayout: '#000b1aa0',
        colorBgContainer: '#001c43a0',
        colorBgElevated: '#002557a0',
        colorBgSpotlight: '#00439fa0'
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

  toggleTheme(themeList[4])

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
