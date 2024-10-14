<template>
  <div :class="[n()]">
    <slot>Bbb</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { BbbProps } from './types'

defineOptions({
  name: 'Bbb'
})

withDefaults(defineProps<BbbProps>(), {})

const { n } = createNamespace('bbb')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
