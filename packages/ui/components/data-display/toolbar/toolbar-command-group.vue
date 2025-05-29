<template>
  <div
    :class="[
      ns.b(),
      removeFirstCommandLeftMargin && ns.m('remove-first-command-left-margin'),
      removeLastCommandRightMargin && ns.m('remove-last-command-right-margin')
    ]"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { toolbarCommandGroupProps, toolbarCommandGroupEmits } from './types'
import { useToolbarCommandGroup } from './use-toolbar-command-group'

defineOptions({
  name: 'MapgisUiToolbarCommandGroup'
})

const props = defineProps(toolbarCommandGroupProps)
const emit = defineEmits(toolbarCommandGroupEmits)

const ns = useNamespace('ui-toolbar-command-group')

const {} = useToolbarCommandGroup(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
