<template>
  <div :class="[ns.b()]">
    <slot name="before"></slot>
    <a-tooltip title="放大" placement="right">
      <div
        :class="[ns.e('button'), ns.em('button', 'zoom-in')]"
        @click="handleZoomIn"
        @mousedown="handleContinueZoomIn"
        @mouseup="handleClearZoomTimer"
      >
        <mapgis-ui-iconfont type="mapgis-plus" />
      </div>
    </a-tooltip>
    <a-tooltip title="缩小" placement="right">
      <div
        :class="[ns.e('button'), ns.em('button', 'zoom-out')]"
        @click="handleZoomOut"
        @mousedown="handleContinueZoomOut"
        @mouseup="handleClearZoomTimer"
      >
        <mapgis-ui-iconfont type="mapgis-minus" />
      </div>
    </a-tooltip>
    <slot name="after"></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { zoomProps, zoomEmits } from './types'
import { useZoom } from './use-zoom'

defineOptions({
  name: 'MapgisZoom'
})

const props = defineProps(zoomProps)
const emit = defineEmits(zoomEmits)

const ns = useNamespace('zoom')

const { handleZoomOut, handleZoomIn, handleContinueZoomIn, handleContinueZoomOut, handleClearZoomTimer } = useZoom(
  props,
  emit
)
</script>

<style lang="less">
@import './style/index.less';
</style>
