<template>
  <div :class="[ns.b()]">
    <slot>ScenePathRoaming</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { scenePathRoamingProps, scenePathRoamingEmits } from './types'
import { useScenePathRoaming } from './use-scene-path-roaming'

defineOptions({
  name: 'Mapgis3dScenePathRoaming'
})

const props = defineProps(scenePathRoamingProps)
const emit = defineEmits(scenePathRoamingEmits)

const ns = useNamespace('3d-scene-path-roaming')

const { getPaths, clear } = useScenePathRoaming(props, emit)

defineExpose({
  getPaths,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
