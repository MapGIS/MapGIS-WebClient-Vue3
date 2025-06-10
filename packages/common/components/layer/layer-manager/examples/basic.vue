<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map">
    <mapgis-layer-manager class="mapgis-component-panel" />
  </component>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Map } from '@mapgis/webclient-common'

const map = new Map()
let engine = ref('cesium')

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'mapboxgl':
      return 'MapgisMapboxglWebMap'
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

// 添加天地图
const tiandituImg = globalThis.getServiceURL('tiandituImg')
const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
map.add(baseLayer)

// 添加湖北省4326地图文档
const hubei4326MapDoc = globalThis.getServiceURL('hubei4326MapDoc')
const mapDocLayer = new zondy.layer.IGSMapImageLayer({ ...hubei4326MapDoc })
map.add(mapDocLayer)

// 添加湖北省4326地图文档
const hubei4326VectorTile = globalThis.getServiceURL('hubei4326VectorTile')
const vectorTileLayer = new zondy.layer.IGSVectorTileLayer({ ...hubei4326VectorTile })
map.add(vectorTileLayer)

// 添加中地大楼
const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
zondyBuilding.extensionOptions = {
  autoReset: true
}
const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
map.add(zondyBuildingLayer)
</script>
