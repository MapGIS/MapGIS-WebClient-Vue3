<template>
  <div :class="[ns.b(), ns.m(props.position)]" :style="style">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { placementProps, placementEmits } from './types'
import { usePlacement } from './use-placement'

defineOptions({
  name: 'MapgisUiPlacement'
})

const props = defineProps(placementProps)
const emit = defineEmits(placementEmits)

const ns = useNamespace('ui-placement')

const { style } = usePlacement(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
