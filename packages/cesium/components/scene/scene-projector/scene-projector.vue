<template>
  <div :class="[ns.b()]">
    <slot>SceneProjector</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneProjectorProps, sceneProjectorEmits } from './types'
import { useSceneProjector } from './use-scene-projector'

defineOptions({
  name: 'Mapgis3dSceneProjector'
})

const props = defineProps(sceneProjectorProps)
const emit = defineEmits(sceneProjectorEmits)

const ns = useNamespace('3d-scene-projector')

const { getProjectors, getCurrentSelectedLayerId, clear } = useSceneProjector(props, emit)

defineExpose({
  getProjectors,
  getCurrentSelectedLayerId,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
