<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-attribute-table-composer
      class="mapgis-component-panel"
      v-bind="props"
      @attributeTableRowClick="handleAttributeTableRowClick"
      @attributeTableRowDoubleClick="handleAttributeTableRowDoubleClick"
      @beforePopupOpen="handleBeforePopupOpen"
      @afterPopupClosed="handleAfterPopupClosed"
    >
    </mapgis-attribute-table-composer>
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
import { ref, computed, reactive } from 'vue'
import { zondy, Map, LayerEventType } from '@mapgis/webclient-common'
import CustomPopup from './popup.vue'

const props = reactive({
  layersParams: null,
  queryOtherOptions: {},
  customMaxHeight: () => 180
})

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

  // 添加湖北省地图服务
  const hubei4326MapDoc = globalThis.getServiceURL('hubei4326MapDoc')
  let hubei4326MapDocLayer = map.findLayerById(hubei4326MapDoc.id)
  if (!hubei4326MapDocLayer) {
    hubei4326MapDocLayer = new zondy.layer.IGSMapImageLayer({ ...hubei4326MapDoc })
    map.add(hubei4326MapDocLayer)
  }

  const layer = map.findLayerById('hubei4326MapDoc')
  if (layer) {
    if (layer.loaded) {
      _buildLayerParams(layer)
    } else {
      layer.on(LayerEventType.layerViewCreated, () => {
        _buildLayerParams(layer)
      })
    }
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

function _buildLayerParams(layer) {
  const layerParams = {
    layer,
    sublayers: layer.allSublayers.items
      .filter(sublayer => {
        return sublayer.sublayers.items.length === 0
      })
      .map(sublayer => {
        return {
          layer: sublayer
        }
      })
  }

  props.layersParams = [layerParams]
}

function handleAttributeTableRowClick(payload) {
  console.log('handleAttributeTableRowClick', payload)
  console.log('阻止默认的平移行为')
  payload.prevent = true
}

function handleAttributeTableRowDoubleClick(payload) {
  console.log('handleAttributeTableRowDoubleClick', payload)
  console.log('阻止默认的缩放行为')
  payload.prevent = true
}

function handleBeforePopupOpen(payload) {
  console.log('handleBeforePopupOpen', payload)
  payload.popupOptions.component = CustomPopup
}

function handleAfterPopupClosed(payload) {
  console.log('handleAfterPopupClosed', payload)
}
</script>
