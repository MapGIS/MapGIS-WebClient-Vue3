<template>
  <div :class="[ns.b()]">
    <slot>Lll</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { lllProps, lllEmits } from './types'
import { useLll } from './use-lll'

defineOptions({
  name: 'Lll'
})

const props = defineProps(lllProps)
const emit = defineEmits(lllEmits)

const ns = useNamespace('lll')

const {} = useLll(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
