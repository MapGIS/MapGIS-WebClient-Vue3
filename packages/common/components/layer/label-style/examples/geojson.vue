<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-label-style class="mapgis-component-panel" @change="handleLabelChange"></mapgis-label-style>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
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

  // 添加湖北省市级区划GeoJSON
  const hubeiGeoJSONReg = {
    id: '湖北省市级区划',
    title: '湖北省市级区划',
    url: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/Vector/json/湖北省市级区划.json`
  }
  let hubeiGeoJSONRegLayer = map.findLayerById(hubeiGeoJSONReg.id)
  if (!hubeiGeoJSONRegLayer) {
    hubeiGeoJSONRegLayer = new zondy.layer.GeoJSONLayer({ ...hubeiGeoJSONReg })
    map.add(hubeiGeoJSONRegLayer)
  }

  // 添加高速公路GeoJSON
  const hubeiGeoJSONLine = {
    id: '高速公路',
    title: '高速公路',
    url: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/Vector/json/高速公路.json`
  }
  let hubeiGeoJSONLineLayer = map.findLayerById(hubeiGeoJSONLine.id)
  if (!hubeiGeoJSONLineLayer) {
    hubeiGeoJSONLineLayer = new zondy.layer.GeoJSONLayer({ ...hubeiGeoJSONLine })
    map.add(hubeiGeoJSONLineLayer)
  }

  // 添加地级市GeoJSON
  const hubeiGeoJSONPoint = {
    id: '地级市',
    title: '地级市',
    url: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/Vector/json/地级市.json`
  }
  let hubeiGeoJSONPointLayer = map.findLayerById(hubeiGeoJSONPoint.id)
  if (!hubeiGeoJSONPointLayer) {
    hubeiGeoJSONPointLayer = new zondy.layer.GeoJSONLayer({ ...hubeiGeoJSONPoint })
    map.add(hubeiGeoJSONPointLayer)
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

// 注记样式改变事件
function handleLabelChange(payload) {
  console.log(payload.labelsVisible)
  console.log(payload.labelingInfo)
}
</script>
