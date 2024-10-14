<template>
  <div :class="[n()]">
    <slot>Vvv</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { VvvProps } from './types'

defineOptions({
  name: 'Vvv'
})

withDefaults(defineProps<VvvProps>(), {})

const { n } = createNamespace('vvv')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
