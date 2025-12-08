<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-terrain-inundation class="mapgis-component-panel"></mapgis-3d-terrain-inundation>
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

  // 添加台湾地形
  const taiwanTerrain = globalThis.getServiceURL('taiwanTerrain')
  const taiwanTerrainLayer = new zondy.layer.IGSSceneLayer({ ...taiwanTerrain })
  map.add(taiwanTerrainLayer)

  sceneViewCesium.flyTo(taiwanTerrain.jump)
}
</script>
