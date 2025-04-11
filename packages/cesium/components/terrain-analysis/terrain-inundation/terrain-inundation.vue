<template>
  <div :class="[ns.b()]">
    <slot>TerrainInundation</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { terrainInundationProps, terrainInundationEmits } from './types'
import { useTerrainInundation } from './use-terrain-inundation'

defineOptions({
  name: 'Mapgis3dTerrainInundation'
})

const props = defineProps(terrainInundationProps)
const emit = defineEmits(terrainInundationEmits)

const ns = useNamespace('3d-terrain-inundation')

const { analysis, clear, refresh } = useTerrainInundation(props, emit)

defineExpose({
  analysis,
  clear,
  refresh
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
