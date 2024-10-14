<template>
  <div :class="[n()]">
    <slot>Ppp</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { PppProps } from './types'

defineOptions({
  name: 'Ppp'
})

withDefaults(defineProps<PppProps>(), {})

const { n } = createNamespace('ppp')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
