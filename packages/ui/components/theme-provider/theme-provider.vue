<template>
  <slot />
</template>

<script setup lang="ts">
import { watchEffect } from 'vue'
import { theme } from 'ant-design-vue'
import { registerTokenToCSSVar } from '@mapgis/webclient-vue3-ui-utils'

const { token } = theme.useToken()

interface ThemeProviderProps {
  /**
   * 指定要应用 CSS 变量的目标元素
   * 如果未指定，则默认应用到 :root 元素
   */
  target?: HTMLElement | null
  /**
   * 当 target 为 null 时，是否将主题应用到 :root 元素
   * 默认为 true，设置为 false 可避免与全局主题冲突
   */
  enableRootTheme?: boolean
}

const props = withDefaults(defineProps<ThemeProviderProps>(), {
  target: undefined,
  enableRootTheme: true
})

defineOptions({
  name: 'MapgisThemeProvider'
})

watchEffect(() => {
  if (props.target || props.enableRootTheme) {
    registerTokenToCSSVar(token.value, props.target)
  }
})
</script>

<style lang="less">
@import './style/index.less';
</style>
