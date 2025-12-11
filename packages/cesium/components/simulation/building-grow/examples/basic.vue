<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-building-grow class="mapgis-component-panel"></mapgis-3d-building-grow>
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

  // 添加单体建筑生长模型
  const buildingGrow = globalThis.getServiceURL('buildingGrow')
  buildingGrow.extensionOptions = {
    autoReset: true
  }
  const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...buildingGrow })
  map.add(zondyBuildingLayer)
}
</script>
