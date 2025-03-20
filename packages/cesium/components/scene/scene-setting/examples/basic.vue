<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-scene-setting class="mapgis-web-scene-panel"></mapgis-3d-scene-setting>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { Zondy } from '@mapgis/webclient-common'

function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new Zondy.Layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  sceneView.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>
