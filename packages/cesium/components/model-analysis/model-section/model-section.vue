<template>
  <div :class="[ns.b()]">
    <slot>ModelSection</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelSectionProps, modelSectionEmits } from './types'
import { useModelSection } from './use-model-section'

defineOptions({
  name: 'Mapgis3dModelSection'
})

const props = defineProps(modelSectionProps)
const emit = defineEmits(modelSectionEmits)

const ns = useNamespace('3d-model-section')

const { updateLayers, analysis, clear } = useModelSection(props, emit)

defineExpose({
  updateLayers,
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
