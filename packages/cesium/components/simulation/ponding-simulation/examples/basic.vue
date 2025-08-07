<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-ponding-simulation class="mapgis-component-panel"></mapgis-3d-ponding-simulation>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const map = payload.map
  const sceneView = payload.sceneView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加地形
  const hubeiTerrain = globalThis.getServiceURL('hubeiTerrain')
  const hubeiTerrainLayer = new zondy.layer.TerrainCacheLayer({ ...hubeiTerrain })
  map.add(hubeiTerrainLayer)

  sceneView.flyTo({
    center: [113.78, 29.47, 5000],
    orientation: {
      heading: 6.283185307179586,
      pitch: -1.5707963267948966,
      roll: 0
    }
  })
}
</script>
