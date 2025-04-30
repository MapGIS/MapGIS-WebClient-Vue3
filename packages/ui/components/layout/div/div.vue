<template>
  <div :class="[ns.b()]">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { divProps, divEmits } from './types'
import { useDiv } from './use-div'

defineOptions({
  name: 'MapgisUiDiv'
})

const props = defineProps(divProps)
const emit = defineEmits(divEmits)

const ns = useNamespace('ui-div')

const {} = useDiv(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
