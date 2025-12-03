<template>
  <mapgis-web-map v-bind="$attrs" @load="handleLoad"></mapgis-web-map>
</template>

<script setup lang="ts">
import { zondy, LayerEventType } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const mapViewMapboxgl = payload.mapViewMapboxgl
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  baseLayer.on(LayerEventType.layerViewCreated, result => {
    mapViewMapboxgl.goTo({
      layer: result.layer
    })
  })
}
</script>
