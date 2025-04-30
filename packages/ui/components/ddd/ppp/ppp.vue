<template>
  <div :class="[ns.b()]">
    <slot>Ppp</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { pppProps, pppEmits } from './types'
import { usePpp } from './use-ppp'

defineOptions({
  name: 'Ppp'
})

const props = defineProps(pppProps)
const emit = defineEmits(pppEmits)

const ns = useNamespace('ppp')

const {} = usePpp(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
