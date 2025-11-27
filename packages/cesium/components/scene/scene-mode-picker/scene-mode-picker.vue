<template>
  <div :class="[ns.b()]">
    <div :id="sceneModePickerContainerId"></div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneModePickerProps, sceneModePickerEmits } from './types'
import { useSceneModePicker } from './use-scene-mode-picker'

defineOptions({
  name: 'Mapgis3dSceneModePicker'
})

const props = defineProps(sceneModePickerProps)
const emit = defineEmits(sceneModePickerEmits)

const ns = useNamespace('3d-scene-mode-picker')

const { sceneModePickerContainerId } = useSceneModePicker(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
