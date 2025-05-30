<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-basemap-manager :basemapList="basemapList" class="mapgis-component-panel"></mapgis-basemap-manager>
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
import { zondy, Map } from '@mapgis/webclient-common'

const basemapList = [
  {
    name: '天地图影像',
    image: '',
    visible: true,
    select: true,
    children: [
      {
        name: '天地图影像底图',
        description: '',
        url: 'http://t0.tianditu.gov.cn/img_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      },
      {
        name: '天地图影像注记',
        description: '',
        url: 'http://t0.tianditu.gov.cn/cia_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      }
    ],
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    id: '790d84a0-8810-4f83-a895-1cfefebd84e2'
  },
  {
    name: '天地图矢量',
    image: '',
    visible: true,
    select: true,
    children: [
      {
        name: '天地图矢量底图',
        description: '',
        url: 'http://t0.tianditu.gov.cn/vec_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      },
      {
        name: '天地图矢量注记',
        description: '',
        url: 'http://t0.tianditu.gov.cn/cva_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      }
    ],
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    id: '7bcba0c2-366d-43a8-90c3-41169d5701e3'
  },
  {
    name: '天地图地形',
    image: '',
    visible: true,
    select: false,
    children: [
      {
        name: '天地图地形晕渲',
        description: '',
        url: 'http://t0.tianditu.gov.cn/ter_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      },
      {
        name: '天地图地形注记',
        description: '',
        url: 'http://t0.tianditu.gov.cn/cta_c/wmts',
        type: 'wmts',
        tokenValue: '4c27d6e0e8a90715b23a989d42272fd8',
        tokenKey: 'tk'
      }
    ],
    spatialReference: {
      wkid: '4326',
      wkt: undefined,
      unit: undefined
    },
    id: '724079fb-d7f9-4dc4-9a2b-db55519ea747'
  }
]

const { LayerType } = zondy.enum

const map = new Map()

let selectedLayerIds = ref([])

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
</script>
