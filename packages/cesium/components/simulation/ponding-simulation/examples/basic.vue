<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-ponding-simulation class="mapgis-component-panel"></mapgis-3d-ponding-simulation>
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

  // 添加湖北地形
  const hubeiTerrain = globalThis.getServiceURL('hubeiTerrain')
  const hubeiTerrainLayer = new zondy.layer.TerrainCacheLayer({ ...hubeiTerrain })
  map.add(hubeiTerrainLayer)

  sceneViewCesium.flyTo(hubeiTerrain.jump)
}
</script>
