<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-symbol-style-fill
      class="mapgis-component-panel"
      :symbol="symbol"
      @change="handleSymbolChange"
    ></mapgis-symbol-style-fill>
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

const graphicsLayerId = 'graphicsLayer'
let symbol
let feature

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

  // 创建Graphics图层对象
  let graphicsLayer = map.findLayerById(graphicsLayerId)
  if (!graphicsLayer) {
    graphicsLayer = new zondy.layer.GraphicsLayer({
      id: graphicsLayerId,
      graphics: []
    })

    // 设置几何样式
    symbol = new zondy.symbol.SimpleFillSymbol({
      // 设置填充颜色
      color: new zondy.Color(0, 255, 0, 0.5),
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
      geometry: new zondy.geometry.Polygon({
        coordinates: [
          [
            [101.36341, 24.032578],
            [118, 30.5],
            [124.13094, 24.032578],
            [124.13094, 36.273224],
            [101.36341, 36.273224],
            [101.36341, 24.032578]
          ]
        ]
      }),
      // 设置几何样式
      symbol: symbol
    })

    // 添加要素
    graphicsLayer.add(feature)

    // 添加图层对象到地图文档中
    map.add(graphicsLayer)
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
}

// 符号改变事件
function handleSymbolChange(payload) {
  symbol = payload.symbol
  feature.symbol = payload.symbol
}
</script>
