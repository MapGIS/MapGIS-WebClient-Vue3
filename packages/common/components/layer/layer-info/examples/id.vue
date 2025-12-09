<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-layer-info :layerId="layerId" class="mapgis-component-panel"></mapgis-layer-info>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
        <a-radio-button value="leaflet">leaflet</a-radio-button>
        <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
        <a-radio-button value="cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { zondy, Map } from '@mapgis/webclient-common'

const map = new Map()

let engine = ref('cesium')

const layerId = 'hubei4326Tile'

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'leaflet':
      return 'MapgisLeafletWebMap'
    case 'mapboxgl':
      return 'MapgisMapboxglWebMap'
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

function handleLoad(payload) {
  const sceneViewCesium = payload.sceneViewCesium
  const mapViewMapboxgl = payload.mapViewMapboxgl
  const mapViewLeaflet = payload.mapViewLeaflet

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }

  // 添加湖北省4326瓦片服务
  const hubei4326Tile = globalThis.getServiceURL(layerId)
  let hubei4326TileLayer = map.findLayerById(hubei4326Tile.id)
  if (!hubei4326TileLayer) {
    hubei4326TileLayer = new zondy.layer.IGSTileLayer({ ...hubei4326Tile })
    map.add(hubei4326TileLayer)
  }

  if (sceneViewCesium) {
    sceneViewCesium.flyTo({
      center: [112.246, 31.072, 1200000]
    })
  } else if (mapViewMapboxgl) {
    mapViewMapboxgl.flyTo({
      center: [112.246, 31.072],
      zoom: 5
    })
  } else if (mapViewLeaflet) {
    mapViewLeaflet.flyTo({
      center: [112.246, 31.072],
      zoom: 5
    })
  }
}
</script>
