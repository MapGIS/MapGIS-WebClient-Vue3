<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-symbol-style-text
      class="mapgis-component-panel"
      :symbol="symbol"
      @change="handleSymbolChange"
    ></mapgis-symbol-style-text>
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
    symbol = new zondy.symbol.TextSymbol({
      // 文本内容
      text: 'MapGIS',
      // 设置文字光晕效果
      // 光晕颜色
      haloColor: new zondy.Color(255, 0, 0, 1),
      // 光晕大小
      haloSize: 10,
      // 设置填充颜色
      color: new zondy.Color(0, 0, 255, 1),
      // 设置字体
      font: new zondy.symbol.Font({
        size: 20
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
