<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-flow-field class="mapgis-component-panel" :serviceUrl="serviceUrl"></mapgis-3d-flow-field>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const serviceUrl = `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}//Raster/NetCDF/wind.nc`

function handleLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)
}
</script>
