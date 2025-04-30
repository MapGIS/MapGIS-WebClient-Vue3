<template>
  <div :class="[ns.b()]">
    <slot>ElevationProfile</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { elevationProfileProps, elevationProfileEmits } from './types'
import { useElevationProfile } from './use-elevation-profile'

defineOptions({
  name: 'Mapgis3dElevationProfile'
})

const props = defineProps(elevationProfileProps)
const emit = defineEmits(elevationProfileEmits)

const ns = useNamespace('3d-elevation-profile')

const { analysis, clear } = useElevationProfile(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
