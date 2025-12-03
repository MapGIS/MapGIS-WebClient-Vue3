<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-add-data class="mapgis-component-panel" ref="addDataRef">
      <template #toolbar>
        <mapgis-ui-toolbar :bordered="false" size="small">
          <!-- 工具按钮 -->
          <mapgis-ui-toolbar-command-group :removeLastCommandRightMargin="false">
            <mapgis-ui-toolbar-command
              v-for="item in toolItems"
              :key="item.label"
              :title="item.label"
              :icon="item.icon"
              :active="activeId === item.id"
              size="small"
              @click="handleToolClick(item)"
            />
          </mapgis-ui-toolbar-command-group>
        </mapgis-ui-toolbar>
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
import { ref, computed, reactive } from 'vue'
import { WMTSLayer, Map } from '@mapgis/webclient-common'
import { set } from 'node_modules/@types/lodash-es'

const props = reactive({})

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

const addDataRef = ref()

let activeId = ref()

const toolItems = [
  {
    id: 'save-data',
    label: '保存',
    icon: 'mapgis-save',
    action: () => {
      const dataList = addDataRef.value.getDataList()
      console.log('dataList: ', dataList)
    }
  }
]

function handleLoad(payload) {
  const sceneView = payload.sceneView
  const mapView = payload.mapView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }
  if (sceneView) {
    sceneView.flyTo({
      center: [112.246, 31.072, 1200000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [112.246, 31.072],
      zoom: 5
    })
  }
}

function handleToolClick(item) {
  activeId.value = item.id
  item.action()
}
</script>
