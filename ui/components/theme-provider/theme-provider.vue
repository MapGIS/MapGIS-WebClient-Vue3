<template>
  <slot />
</template>

<script setup lang="ts">
import { watchEffect } from 'vue'
import { theme } from 'ant-design-vue'
import { registerTokenToCSSVar } from '@mapgis/webclient-vue-ui-utils'

const { token } = theme.useToken()

defineOptions({
  name: 'ThemeProvider'
})

watchEffect(() => {
  registerTokenToCSSVar(token.value)
})
</script>
