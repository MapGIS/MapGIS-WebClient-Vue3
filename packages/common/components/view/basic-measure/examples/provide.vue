<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-basic-measure v-if="mapInitialized" class="mapgis-component-panel"></mapgis-basic-measure>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid" @change="handleEngineChange">
        <a-radio-button value="leaflet">leaflet</a-radio-button>
        <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
        <a-radio-button value="cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, provide, shallowRef } from 'vue'
import { zondy, Map } from '@mapgis/webclient-common'

const map = new Map()

let engine = ref('cesium')
let engineRef = ref(null)
let viewRef = shallowRef(null)
let mapInitialized = ref(false)

provide('engine', engineRef)
provide('view', viewRef)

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

function handleEngineChange() {
  mapInitialized.value = false
}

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

  if (sceneViewCesium) {
    sceneViewCesium.flyTo({
      center: [113, 30, 20000000]
    })
  } else if (mapViewMapboxgl) {
    mapViewMapboxgl.flyTo({
      center: [113, 30],
      zoom: 2
    })
  } else if (mapViewLeaflet) {
    mapViewLeaflet.flyTo({
      center: [113, 30],
      zoom: 2
    })
  }

  engineRef.value = engine.value
  viewRef.value = sceneViewCesium || mapViewMapboxgl || mapViewLeaflet

  mapInitialized.value = true
}
</script>
