<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-symbol class="mapgis-component-panel" :symbol="symbol" @symbol-changed="symbolChanged"></mapgis-symbol>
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
import { Map, zondy } from '@mapgis/webclient-common'

const map = new Map()
let engine = ref('cesium')
let symbol
let feature

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'mapboxgl':
      return 'MapgisMapboxglWebMap'
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

// 添加天地图
const tiandituImg = globalThis.getServiceURL('tiandituImg')
let tiandituImgLayer = map.findLayerById(tiandituImg.id)
if (!tiandituImgLayer) {
  tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(tiandituImgLayer)
}

// 符号改变事件
function symbolChanged(payload) {
  feature.symbol = payload.symbol
}

// 视图加载完毕事件
function handLoad(payload) {
  const sceneView = payload.sceneView
  const mapView = payload.mapView

  if (sceneView) {
    sceneView.flyTo({
      center: [113, 30, 20000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [113, 30],
      zoom: 8
    })
  }

  // 创建Graphics图层对象
  const graphicsLayer = new zondy.layer.GraphicsLayer({
    graphics: []
  })
  // 添加图层对象到地图文档中
  map.add(graphicsLayer)
  // 设置几何样式
  symbol = new zondy.symbol.SimpleMarkerSymbol({
    // 设置填充颜色
    color: new zondy.Color(0, 0, 255, 1),
    // 设置Marker形状，默认'circle',可选"circle"|"square"|"cross"|"x"|"diamond"|"triangle"
    style: 'triangle',
    // 设置半径，单位像素
    size: 30,
    // 设置外边线样式
    outline: new zondy.symbol.SimpleLineSymbol({
      // 设置外边线颜色
      color: new zondy.Color(255, 0, 0, 1),
      // 设置外边线宽度，单位像素
      width: 2
    })
  })

  // 创建几何要素
  feature = new zondy.Feature({
    // 创建几何对象
    geometry: new zondy.geometry.Point({
      coordinates: [113, 30]
    }),
    // 设置几何样式
    symbol: symbol
  })
  // 添加要素
  graphicsLayer.add(feature)
}
</script>
