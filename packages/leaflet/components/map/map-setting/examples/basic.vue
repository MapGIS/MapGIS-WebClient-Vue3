<template>
  <mapgis-web-map @load="handleLoad">
    <mapgis-map-setting class="mapgis-component-panel"></mapgis-map-setting>
  </mapgis-web-map>
</template>

<script setup lang="ts">
import { zondy, LayerEventType } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const mapViewLeaflet = payload.mapViewLeaflet
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  baseLayer.on(LayerEventType.layerViewCreated, result => {
    mapViewLeaflet.goTo({
      layer: result.layer
    })
  })
}
</script>
