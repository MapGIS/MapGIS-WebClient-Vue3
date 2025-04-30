<template>
  <div :class="[ns.b()]">
    <slot>VvvXxx</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { vvvXxxProps, vvvXxxEmits } from './types'
import { useVvvXxx } from './use-vvv-xxx'

defineOptions({
  name: 'VvvXxx'
})

const props = defineProps(vvvXxxProps)
const emit = defineEmits(vvvXxxEmits)

const ns = useNamespace('vvv-xxx')

const {} = useVvvXxx(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
