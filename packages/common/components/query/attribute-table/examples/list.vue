<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-feature-query
      v-if="showQueryPanel"
      class="mapgis-component-panel"
      @queryParamsChange="handleQueryParamsChange"
    ></mapgis-feature-query>
    <mapgis-attribute-table
      v-if="!showQueryPanel"
      class="mapgis-component-panel"
      :layerParams="layerParams"
    ></mapgis-attribute-table>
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
import { zondy, Map, Layer } from '@mapgis/webclient-common'

let showQueryPanel = ref(true)

let layerParams = ref()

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

function handLoad(payload) {
  const sceneView = payload.sceneView
  const mapView = payload.mapView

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

  if (sceneView) {
    sceneView.flyTo({
      center: [113, 30, 20000000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [113, 30],
      zoom: 8
    })
  }
}

function handleQueryParamsChange(layers, geometry, options) {
  layerParams.value = layers
  showQueryPanel.value = false
}
</script>
