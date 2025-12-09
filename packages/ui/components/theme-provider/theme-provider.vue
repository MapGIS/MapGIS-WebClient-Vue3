<template>
  <slot />
</template>

<script setup lang="ts">
import { watchEffect } from 'vue'
import { theme } from 'ant-design-vue'
import { registerTokenToCSSVar } from '@mapgis/webclient-vue3-ui-utils'

const { token } = theme.useToken()

defineOptions({
  name: 'MapgisThemeProvider'
})

watchEffect(() => {
  registerTokenToCSSVar(token.value)
})
</script>

<style lang="less">
@import './style/index.less';
</style>
