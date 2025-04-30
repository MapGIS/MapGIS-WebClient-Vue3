<template>
  <div :class="[ns.b()]">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { toolbarSpaceProps, toolbarSpaceEmits } from './types'
import { useToolbarSpace } from './use-toolbar-space'

defineOptions({
  name: 'MapgisUiToolbarSpace'
})

const props = defineProps(toolbarSpaceProps)
const emit = defineEmits(toolbarSpaceEmits)

const ns = useNamespace('ui-toolbar-space')

const {} = useToolbarSpace(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
