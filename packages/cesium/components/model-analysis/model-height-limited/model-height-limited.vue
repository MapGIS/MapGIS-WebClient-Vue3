<template>
  <div :class="[ns.b()]">
    <slot>ModelHeightLimited</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelHeightLimitedProps, modelHeightLimitedEmits } from './types'
import { useModelHeightLimited } from './use-model-height-limited'

defineOptions({
  name: 'Mapgis3dModelHeightLimited'
})

const props = defineProps(modelHeightLimitedProps)
const emit = defineEmits(modelHeightLimitedEmits)

const ns = useNamespace('3d-model-height-limited')

const { updateLayers, analysis, clear } = useModelHeightLimited(props, emit)

defineExpose({
  updateLayers,
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
