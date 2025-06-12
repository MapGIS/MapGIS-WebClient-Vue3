<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-layer-info :layerId="layerId" class="mapgis-component-panel"></mapgis-layer-info>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
        <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
        <a-radio-button value="cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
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

const layerId = 'hubei4326Tile'
// 添加中地大楼
const hubei4326Tile = globalThis.getServiceURL('hubei4326Tile')
const hubei4326TileLayer = new zondy.layer.IGSTileLayer({ ...hubei4326Tile })
map.add(hubei4326TileLayer)

function handLoad(payload) {
  const sceneView = payload.sceneView
  const mapView = payload.mapView

  if (sceneView) {
    sceneView.flyTo({
      center: [112, 31, 1000000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [112, 31],
      zoom: 6
    })
  }
}
</script>
