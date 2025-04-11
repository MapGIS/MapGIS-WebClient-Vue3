<template>
  <div :class="[ns.b()]">
    <slot>SceneRotate</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { sceneRotateProps, sceneRotateEmits } from './types'
import { useSceneRotate } from './use-scene-rotate'

defineOptions({
  name: 'Mapgis3dSceneRotate'
})

const props = defineProps(sceneRotateProps)
const emit = defineEmits(sceneRotateEmits)

const ns = useNamespace('3d-scene-rotate')

const { clear } = useSceneRotate(props, emit)

defineExpose({
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
