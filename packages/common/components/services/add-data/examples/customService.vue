<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-add-data
      class="mapgis-component-panel"
      ref="addDataRef"
      @addCustomLayer="handleAddCustomLayer"
      @removeCustomLayer="handleRemoveCustomLayer"
    >
    </mapgis-add-data>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, reactive, nextTick } from 'vue'
import { WMTSLayer, Map, LayerEventType } from '@mapgis/webclient-common'
import CustomCZMLLayer from './CustomCzmlLayer.ts'

const props = reactive({})

const map = new Map()

let engine = ref('cesium')

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

const addDataRef = ref()

let innerViewer

let customLayer

let innerLayer

function handleLoad(payload) {
  const sceneView = payload.sceneView

  innerViewer = sceneView.getInnerView()

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }
  if (sceneView) {
    sceneView.flyTo({
      center: [112.246, 31.072, 12000000]
    })
  }

  nextTick(() => {
    addDataRef.value.addCustomService({ value: 'czml', label: 'CZML' })
  })
}

function handleAddCustomLayer(layer) {
  const { url, type, visible, id } = layer
  // 创建CustomCZMLLayer图层实例。
  customLayer = new CustomCZMLLayer({
    id,
    url,
    type,
    visible
  })
  // 初始化自定义图层相关的事件
  initCustomLayerEvent()
  // map中加载自定义图层
  map.add(customLayer)
}

// 初始化自定义图层相关的事件
function initCustomLayerEvent() {
  // 图层添加事件
  customLayer.on(LayerEventType.layerAdd, function (event) {
    addInnerLayer()
  })
  // 图层移除事件
  customLayer.on(LayerEventType.layerRemove, function (event) {
    removeInnerLayer()
  })
}

// 引擎中添加（自定义图层对应的）引擎图层innerLayer。
function addInnerLayer() {
  return new Promise(function (resolve, reject) {
    innerViewer.dataSources.add(Cesium.CzmlDataSource.load(customLayer.url)).then(dataSource => {
      innerLayer = dataSource
      resolve(dataSource)
    })
  })
}

// 引擎中移除（自定义图层对应的）引擎图层innerLayer。
function removeInnerLayer() {
  if (innerViewer && innerLayer) {
    innerViewer.dataSources.remove(innerLayer)
  }
}

function handleRemoveCustomLayer(layer) {
  const findLayer = map.findLayerById(layer.id)
  if (findLayer) {
    map.remove(findLayer)
  }
}
</script>
