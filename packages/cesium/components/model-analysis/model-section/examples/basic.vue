<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-model-section class="mapgis-component-panel"></mapgis-3d-model-section>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加中地大楼
  const zondyBuilding = globalThis.getServiceURL('dizhiti')
  zondyBuilding.title = '地质体模型'
  zondyBuilding.extensionOptions = {
    autoReset: true,
    hasSectionGeometry: true
  }
  const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
  map.add(zondyBuildingLayer)
}
</script>
