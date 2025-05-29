<template>
  <div :class="[ns.b()]">
    <a-tooltip title="放大" placement="right">
      <div :class="[ns.e('button'), ns.em('button', 'zoom-in')]" @click="onZoomIn">
        <mapgis-ui-iconfont type="mapgis-plus" />
      </div>
    </a-tooltip>
    <a-tooltip title="缩小" placement="right">
      <div :class="[ns.e('button'), ns.em('button', 'zoom-out')]" @click="onZoomOut">
        <mapgis-ui-iconfont type="mapgis-minus" />
      </div>
    </a-tooltip>
    <a-tooltip title="重置" placement="right">
      <div :class="[ns.e('button'), ns.em('button', 'zoom-reset')]" @click="onZoomReset">
        <mapgis-ui-iconfont type="mapgis-home" />
      </div>
    </a-tooltip>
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

const { onZoomOut, onZoomIn, onZoomReset } = useZoom(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
