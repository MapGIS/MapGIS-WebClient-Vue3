<template>
  <div :class="[n()]">
    <slot>Mmm</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { MmmProps } from './types'

defineOptions({
  name: 'Mmm'
})

withDefaults(defineProps<MmmProps>(), {})

const { n } = createNamespace('mmm')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
