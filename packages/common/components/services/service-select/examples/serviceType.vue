<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-service-select
      class="mapgis-component-panel"
      :rootServerUrl="rootServerUrl"
      :serviceType="serviceType"
      @change="change"
    ></mapgis-service-select>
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

const rootServerUrl = ref(`${globalThis.SERVERS_CONFIG.IGSERVER_BASE_URL}/igs/rest/services`)

const serviceType = 'IGSRestMap'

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
  const sceneView = payload.sceneView
  const mapView = payload.mapView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }

  if (sceneView) {
    sceneView.flyTo({
      center: [112.246, 31.072, 1200000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [112.246, 31.072],
      zoom: 5
    })
  }
}

function change(val) {
  console.log('serviceInfo: ', val)
}
</script>
