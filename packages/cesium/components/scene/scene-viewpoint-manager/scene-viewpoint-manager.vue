<template>
  <div :class="[ns.b()]">
    <slot name="toolbar"></slot>
    <slot>SceneViewpointManager</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneViewpointManagerProps, sceneViewpointManagerEmits } from './types'
import { useSceneViewpointManager } from './use-scene-viewpoint-manager'

defineOptions({
  name: 'Mapgis3dSceneViewpointManager'
})

const props = defineProps(sceneViewpointManagerProps)
const emit = defineEmits(sceneViewpointManagerEmits)

const ns = useNamespace('3d-scene-viewpoint-manager')

const { getViewpoints, clear } = useSceneViewpointManager(props, emit)

defineExpose({
  getViewpoints,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
