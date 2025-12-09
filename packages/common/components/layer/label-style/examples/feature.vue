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

  // 添加湖北省4326要素服务（默认是区类型)
  const hubei4326Feature = globalThis.getServiceURL('hubei4326FeatureV2a')
  let hubei4326FeatureLayer = map.findLayerById(hubei4326Feature.id)
  if (!hubei4326FeatureLayer) {
    hubei4326FeatureLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326Feature })
    map.add(hubei4326FeatureLayer)
  }

  // 添加湖北省4326要素服务（线类型）
  const hubei4326FeatureLine = { ...hubei4326Feature }
  hubei4326FeatureLine.id = `${hubei4326FeatureLine.id}-line`
  hubei4326FeatureLine.title = `${hubei4326FeatureLine.title}-线`
  hubei4326FeatureLine.url = replaceLastSegment(hubei4326FeatureLine.url, '2-23')
  let hubei4326FeatureLineLayer = map.findLayerById(hubei4326FeatureLine.id)
  if (!hubei4326FeatureLineLayer) {
    hubei4326FeatureLineLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326FeatureLine })
    map.add(hubei4326FeatureLineLayer)
  }

  // 添加湖北省4326要素服务（点类型）
  const hubei4326FeaturePoint = { ...hubei4326Feature }
  hubei4326FeaturePoint.id = `${hubei4326FeaturePoint.id}-point`
  hubei4326FeaturePoint.title = `${hubei4326FeaturePoint.title}-点`
  hubei4326FeaturePoint.url = replaceLastSegment(hubei4326FeaturePoint.url, '5')
  let hubei4326FeaturePointLayer = map.findLayerById(hubei4326FeaturePoint.id)
  if (!hubei4326FeaturePointLayer) {
    hubei4326FeaturePointLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326FeaturePoint })
    map.add(hubei4326FeaturePointLayer)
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

function replaceLastSegment(url, newStr) {
  return url.replace(/\/[^\/]*$/, '/' + newStr)
}
</script>
