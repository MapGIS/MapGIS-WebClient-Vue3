<template>
  <div :class="[n()]">
    <slot>Lll</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { LllProps } from './types'

defineOptions({
  name: 'Lll'
})

withDefaults(defineProps<LllProps>(), {})

const { n } = createNamespace('lll')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
