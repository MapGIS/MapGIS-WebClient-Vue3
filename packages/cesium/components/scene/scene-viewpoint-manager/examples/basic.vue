<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-scene-viewpoint-manager class="mapgis-component-panel"></mapgis-3d-scene-viewpoint-manager>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)
}
</script>
