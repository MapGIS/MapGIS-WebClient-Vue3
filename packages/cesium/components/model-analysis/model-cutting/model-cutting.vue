<template>
  <div :class="[ns.b()]">
    <slot>ModelCutting</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelCuttingProps, modelCuttingEmits } from './types'
import { useModelCutting } from './use-model-cutting'

defineOptions({
  name: 'Mapgis3dModelCutting'
})

const props = defineProps(modelCuttingProps)
const emit = defineEmits(modelCuttingEmits)

const ns = useNamespace('3d-model-cutting')

const { updateLayers, analysis, clear } = useModelCutting(props, emit)

defineExpose({
  updateLayers,
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
