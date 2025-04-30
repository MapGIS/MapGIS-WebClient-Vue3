<template>
  <div :class="[ns.b()]">
    <slot>Bbb</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { bbbProps, bbbEmits } from './types'
import { useBbb } from './use-bbb'

defineOptions({
  name: 'Bbb'
})

const props = defineProps(bbbProps)
const emit = defineEmits(bbbEmits)

const ns = useNamespace('bbb')

const {} = useBbb(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
