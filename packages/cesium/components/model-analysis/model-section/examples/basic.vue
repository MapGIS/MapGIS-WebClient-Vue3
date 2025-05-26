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

  // 添加地质体模型
  const dizhiti = globalThis.getServiceURL('dizhiti')
  dizhiti.title = '地质体模型'
  dizhiti.extensionOptions = {
    autoReset: true,
    hasSectionGeometry: true
  }
  const dizhitiLayer = new zondy.layer.M3DModelCacheLayer({ ...dizhiti })
  map.add(dizhitiLayer)
}
</script>
