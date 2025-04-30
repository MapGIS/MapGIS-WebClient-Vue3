<template>
  <div :class="[ns.b(), hasPadding && ns.m('has-padding')]">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { toolbarTitleProps, toolbarTitleEmits } from './types'
import { useToolbarTitle } from './use-toolbar-title'

defineOptions({
  name: 'MapgisUiToolbarTitle'
})

const props = defineProps(toolbarTitleProps)
const emit = defineEmits(toolbarTitleEmits)

const ns = useNamespace('ui-toolbar-title')

const {} = useToolbarTitle(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
