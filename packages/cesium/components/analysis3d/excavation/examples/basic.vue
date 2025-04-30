<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-excavation class="mapgis-component-panel"></mapgis-3d-excavation>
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

  // 添加中地大楼
  const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
  zondyBuilding.title = '中地大楼'
  zondyBuilding.extensionOptions = {
    autoReset: true
  }
  const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
  map.add(zondyBuildingLayer)
}
</script>
