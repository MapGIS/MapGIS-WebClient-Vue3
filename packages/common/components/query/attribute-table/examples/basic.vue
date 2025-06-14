<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-attribute-query
      v-if="showQueryPanel"
      class="mapgis-component-panel"
      @queryParamsChange="handleQueryParamsChange"
    ></mapgis-attribute-query>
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
  const hubei4326Feature = globalThis.getServiceURL('hubei4326Feature')
  let hubei4326FeatureLayer = map.findLayerById(hubei4326Feature.id)
  if (!hubei4326FeatureLayer) {
    hubei4326FeatureLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326Feature })
    map.add(hubei4326FeatureLayer)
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

function handleQueryParamsChange(layer, options) {
  layerParams.value = layer
  showQueryPanel.value = false
}
</script>
