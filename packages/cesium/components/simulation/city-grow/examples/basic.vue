<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-city-grow
      class="mapgis-component-panel"
      v-bind="props"
      @select="handleDataSourceSelect"
    ></mapgis-3d-city-grow>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { zondy } from '@mapgis/webclient-common'

const props = reactive({
  // 数据源列表
  dataSourceList: [
    {
      url: 'http://10.10.130.72:8089/igs/rest/services/Map/深圳市白模/FeatureServer'
    }
  ]
})

function handleLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)
}

function handleDataSourceSelect(payload) {
  console.log(payload)
}
</script>
