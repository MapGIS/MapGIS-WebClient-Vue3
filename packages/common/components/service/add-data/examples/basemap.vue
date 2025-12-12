<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-add-data class="mapgis-component-panel" defaultActiveKey="basemap" @add="handleAddData">
      <template #beforeUrlTabs>
        <a-tab-pane key="basemap" tab="在线底图">
          <mapgis-basemap-manager :basemapList="basemapList" singleMode> </mapgis-basemap-manager>
        </a-tab-pane>
      </template>
    </mapgis-add-data>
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
import { Map } from '@mapgis/webclient-common'

const basemapList = [
  {
    id: '790d84a0-8810-4f83-a895-1cfefebd84e2',
    name: '天地图影像',
    image: '',
    visible: true,
    select: true,
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    children: [
      {
        name: '天地图影像底图',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/img_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      },
      {
        name: '天地图影像注记',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/cia_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      }
    ]
  },
  {
    id: '7bcba0c2-366d-43a8-90c3-41169d5701e3',
    name: '天地图矢量',
    image: '',
    visible: true,
    select: false,
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    children: [
      {
        name: '天地图矢量底图',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/vec_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      },
      {
        name: '天地图矢量注记',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/cva_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      }
    ]
  },
  {
    id: '724079fb-d7f9-4dc4-9a2b-db55519ea747',
    name: '天地图地形',
    image: '',
    visible: true,
    select: false,
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    children: [
      {
        name: '天地图地形晕渲',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/ter_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      },
      {
        name: '天地图地形注记',
        description: '',
        type: 'wmts',
        url: 'http://t0.tianditu.gov.cn/cta_c/wmts',
        tokenKey: 'tk',
        tokenValue: globalThis.SERVERS_CONFIG.TIANDITU_TOKEN
      }
    ]
  }
]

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

function handleAddData(payload) {
  console.log(payload)
}
</script>
