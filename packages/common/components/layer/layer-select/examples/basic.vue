<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-layer-select
      v-model:value="selectedLayerIds"
      :layerTypes="[LayerType.IGSImage, LayerType.IGSTile, LayerType.IGSVectorTile, LayerType.WMS, LayerType.WMTS]"
      class="mapgis-component-panel"
    ></mapgis-layer-select>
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

const { LayerType } = zondy.enum

const map = new Map()

let selectedLayerIds = ref([])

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

  // 添加hubei4326WMS
  const hubei4326WMS = globalThis.getServiceURL('hubei4326WMS')
  let hubei4326WMSLayer = map.findLayerById(hubei4326WMS.id)
  if (!hubei4326WMSLayer) {
    hubei4326WMSLayer = new zondy.layer.WMSLayer({ ...hubei4326WMS })
    map.add(hubei4326WMSLayer)
  }

  // 添加hubei4326VectorTile
  const hubei4326VectorTile = globalThis.getServiceURL('hubei4326VectorTile')
  let hubei4326VectorTileLayer = map.findLayerById(hubei4326VectorTile.id)
  if (!hubei4326VectorTileLayer) {
    hubei4326VectorTileLayer = new zondy.layer.IGSVectorTileLayer({ ...hubei4326VectorTile })
    map.add(hubei4326VectorTileLayer)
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
