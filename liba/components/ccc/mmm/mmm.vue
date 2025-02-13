<template>
  <div :class="[ns.b()]">
    <slot>Mmm</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/components-liba-utils'
import { mmmProps, mmmEmits } from './types'
import { useMmm } from './use-mmm'

defineOptions({
  name: 'Mmm'
})

const props = defineProps(mmmProps)
const emit = defineEmits(mmmEmits)

const ns = useNamespace('mmm')

const {} = useMmm(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
