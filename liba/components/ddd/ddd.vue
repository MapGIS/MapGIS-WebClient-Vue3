<template>
  <div :class="[n()]">
    <slot>Ddd</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { DddProps } from './types'

defineOptions({
  name: 'Ddd'
})

withDefaults(defineProps<DddProps>(), {})

const { n } = createNamespace('ddd')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
