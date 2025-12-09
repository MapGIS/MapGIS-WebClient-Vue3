<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-layer-manager class="mapgis-component-panel" />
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

  // 添加湖北省地图服务
  const hubei4326MapDoc = globalThis.getServiceURL('hubei4326MapDoc')
  let hubei4326MapDocLayer = map.findLayerById(hubei4326MapDoc.id)
  if (!hubei4326MapDocLayer) {
    hubei4326MapDocLayer = new zondy.layer.IGSMapImageLayer({ ...hubei4326MapDoc })
    map.add(hubei4326MapDocLayer)
  }

  // 添加hubei4326VectorTile
  const hubei4326VectorTile = globalThis.getServiceURL('hubei4326VectorTile')
  let hubei4326VectorTileLayer = map.findLayerById(hubei4326VectorTile.id)
  if (!hubei4326VectorTileLayer) {
    hubei4326VectorTileLayer = new zondy.layer.IGSVectorTileLayer({ ...hubei4326VectorTile })
    map.add(hubei4326VectorTileLayer)
  }

  // 添加中地大楼
  const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
  let zondyBuildingLayer = map.findLayerById(zondyBuilding.id)
  if (!zondyBuildingLayer) {
    zondyBuilding.extensionOptions = {
      autoReset: true
    }
    zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
    map.add(zondyBuildingLayer)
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
