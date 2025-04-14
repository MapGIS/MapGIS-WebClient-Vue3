<template>
  <div :class="[ns.b()]">
    <slot>TerrainIsoline</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-hooks'
import { terrainIsolineProps, terrainIsolineEmits } from './types'
import { useTerrainIsoline } from './use-terrain-isoline'

defineOptions({
  name: 'Mapgis3dTerrainIsoline'
})

const props = defineProps(terrainIsolineProps)
const emit = defineEmits(terrainIsolineEmits)

const ns = useNamespace('3d-terrain-isoline')

const { analysis, clear } = useTerrainIsoline(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
