<template>
  <button :class="[n(), type && n(`--${type}`)]">
    <slot>Aaa</slot>
  </button>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { AaaProps } from './types'

defineOptions({
  name: 'Aaa'
})

withDefaults(defineProps<AaaProps>(), {
  type: 'primary'
})

const { n } = createNamespace('aaa')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
