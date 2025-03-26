<template>
  <div :class="[ns.b()]">
    <slot>TerrainEarthwork</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { terrainEarthworkProps, terrainEarthworkEmits } from './types'
import { useTerrainEarthwork } from './use-terrain-earthwork'

defineOptions({
  name: 'Mapgis3dTerrainEarthwork'
})

const props = defineProps(terrainEarthworkProps)
const emit = defineEmits(terrainEarthworkEmits)

const ns = useNamespace('3d-terrain-earthwork')

const {} = useTerrainEarthwork(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
