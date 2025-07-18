<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-scene-measure continueDrawing realtime multiple class="mapgis-component-panel"></mapgis-3d-scene-measure>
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

  // 添加中地大楼
  const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
  zondyBuilding.extensionOptions = {
    autoReset: true
  }
  const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
  map.add(zondyBuildingLayer)

  // 添加湖北地形
  const hubeiTerrain = globalThis.getServiceURL('hubeiTerrain')
  const hubeiTerrainLayer = new zondy.layer.TerrainCacheLayer({ ...hubeiTerrain })
  map.add(hubeiTerrainLayer)
}
</script>
