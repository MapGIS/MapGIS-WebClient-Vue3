<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-scene-mode-picker class="mapgis-component-position"></mapgis-3d-scene-mode-picker>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const sceneViewCesium = payload.sceneViewCesium
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  sceneViewCesium.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>
