<template>
  <mapgis-web-scene @load="handLoad"></mapgis-web-scene>
</template>

<script setup lang="ts">
function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView

  // 添加天地图
  const tiandituImg = window.getServiceURL('tiandituImg')
  const baseLayer = new Zondy.Layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  sceneView.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>
