<template>
  <div :class="[ns.b()]">
    <slot>SceneFreeRoaming</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneFreeRoamingProps, sceneFreeRoamingEmits } from './types'
import { useSceneFreeRoaming } from './use-scene-free-roaming'

defineOptions({
  name: 'Mapgis3dSceneFreeRoaming'
})

const props = defineProps(sceneFreeRoamingProps)
const emit = defineEmits(sceneFreeRoamingEmits)

const ns = useNamespace('3d-scene-free-roaming')

const { clear } = useSceneFreeRoaming(props, emit)

defineExpose({
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
