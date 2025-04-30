<template>
  <div :class="[ns.b(), size && ns.m(`${size}`), bordered && ns.m('bordered')]">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { toolbarProps, toolbarEmits } from './types'
import { useToolbar } from './use-toolbar'

defineOptions({
  name: 'MapgisUiToolbar'
})

const props = defineProps(toolbarProps)
const emit = defineEmits(toolbarEmits)

const ns = useNamespace('ui-toolbar')

const {} = useToolbar(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
