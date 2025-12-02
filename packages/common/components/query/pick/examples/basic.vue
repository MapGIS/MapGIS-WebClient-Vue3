<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-pick
      class="mapgis-component-position"
      @pickLayers="handlePickLayers"
      @pickedFeatures="handlePickedFeatures"
      @beforePopupOpen="handleBeforePopupOpen"
      @afterPopupClosed="handleAfterPopupClosed"
      @queryParamsChange="handleQueryParamsChange"
    ></mapgis-pick>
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

  // 添加世界影像
  const imageServer = globalThis.getServiceURL('world')
  let imageServerLayer = map.findLayerById(imageServer.id)
  if (!imageServerLayer) {
    imageServerLayer = new zondy.layer.IGSImageryLayer({ ...imageServer })
    map.add(imageServerLayer)
  }

  // 添加湖北省地图服务
  const hubei4326MapDoc = globalThis.getServiceURL('hubei4326MapDoc')
  let hubei4326MapDocLayer = map.findLayerById(hubei4326MapDoc.id)
  if (!hubei4326MapDocLayer) {
    hubei4326MapDocLayer = new zondy.layer.IGSMapImageLayer({ ...hubei4326MapDoc })
    map.add(hubei4326MapDocLayer)
  }

  // 添加湖北省4326要素服务
  const hubei4326Feature = globalThis.getServiceURL('hubei4326FeatureV2a')
  let hubei4326FeatureLayer = map.findLayerById(hubei4326Feature.id)
  if (!hubei4326FeatureLayer) {
    hubei4326FeatureLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326Feature })
    map.add(hubei4326FeatureLayer)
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

// 可进行拾取的图层
function handlePickLayers(payload) {
  console.log('pickLayers', payload)
}

// 拾取到的信息
function handlePickedFeatures(payload) {
  console.log('pickedFeatures', payload)
}

// 气泡框打开之前
function handleBeforePopupOpen(payload) {
  console.log('handleBeforePopupOpen', payload)
}

// 气泡框关闭之后
function handleAfterPopupClosed() {
  console.log('handleAfterPopupClosed')
}

// 属性表查询参数
function handleQueryParamsChange(payload) {
  console.log('handleQueryParamsChange', payload)
}
</script>
