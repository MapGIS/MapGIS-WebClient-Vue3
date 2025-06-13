<template>
  <div :class="[ns.b()]">
    <slot>LayerStyle</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleProps, layerStyleEmits } from './types'
import { useLayerStyle } from './use-layer-style'

defineOptions({
  name: 'MapgisLayerStyle'
})

const props = defineProps(layerStyleProps)
const emit = defineEmits(layerStyleEmits)

const ns = useNamespace('layer-style')

const {} = useLayerStyle(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
