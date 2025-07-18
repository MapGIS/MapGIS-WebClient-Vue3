<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-model-setting
      class="mapgis-component-panel"
      :show-popup="true"
      :show-model-switch="true"
    ></mapgis-3d-model-setting>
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
}
</script>
