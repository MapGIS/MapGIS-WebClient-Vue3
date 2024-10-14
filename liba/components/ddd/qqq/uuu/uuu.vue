<template>
  <div :class="[n()]">
    <slot>Uuu</slot>
  </div>
</template>

<script lang="ts" setup>
import { createNamespace } from '@mapgis/components-liba-utils'
import { UuuProps } from './types'

defineOptions({
  name: 'Uuu'
})

withDefaults(defineProps<UuuProps>(), {})

const { n } = createNamespace('uuu')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
