<template>
  <div :class="[ns.b()]">
    <slot>TerrainSlope</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-hooks'
import { terrainSlopeProps, terrainSlopeEmits } from './types'
import { useTerrainSlope } from './use-terrain-slope'

defineOptions({
  name: 'Mapgis3dTerrainSlope'
})

const props = defineProps(terrainSlopeProps)
const emit = defineEmits(terrainSlopeEmits)

const ns = useNamespace('3d-terrain-slope')

const { analysis, clear } = useTerrainSlope(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
