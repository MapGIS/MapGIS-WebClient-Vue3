<template>
  <mapgis-web-scene :statusbar="true" :map="map" @load="handleLoad"></mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const map = new zondy.Map()

function handleLoad(payload) {
  const sceneViewCesium = payload.sceneViewCesium

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  sceneViewCesium.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>
