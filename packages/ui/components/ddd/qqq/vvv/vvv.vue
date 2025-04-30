<template>
  <div :class="[ns.b()]">
    <slot>Vvv</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { vvvProps, vvvEmits } from './types'
import { useVvv } from './use-vvv'

defineOptions({
  name: 'Vvv'
})

const props = defineProps(vvvProps)
const emit = defineEmits(vvvEmits)

const ns = useNamespace('vvv')

const {} = useVvv(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
