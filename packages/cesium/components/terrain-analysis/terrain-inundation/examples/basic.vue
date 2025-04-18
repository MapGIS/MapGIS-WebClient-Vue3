<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-terrain-inundation class="mapgis-component-panel"></mapgis-3d-terrain-inundation>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加台湾地形
  const taiwanTerrain = globalThis.getServiceURL('taiwanTerrain')
  const taiwanTerrainLayer = new zondy.layer.IGSSceneLayer({ ...taiwanTerrain })
  map.add(taiwanTerrainLayer)

  sceneView.flyTo(taiwanTerrain.jump)
}
</script>
