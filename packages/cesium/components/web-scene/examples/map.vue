<template>
  <mapgis-web-scene v-if="mapInitialization" :map="map" @load="handLoad"></mapgis-web-scene>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Zondy } from '@mapgis/webclient-common'

const map = ref()
const mapInitialization = ref(false)

onMounted(() => {
  map.value = new Zondy.Map()
  mapInitialization.value = true
})

function handLoad(payload) {
  const sceneView = payload.sceneView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new Zondy.Layer.WMTSLayer({ ...tiandituImg })
  map.value.add(baseLayer)

  sceneView.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>
