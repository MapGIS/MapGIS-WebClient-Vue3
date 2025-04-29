<template>
  <mapgis-web-map :statusbar="true" :map="map" @load="handLoad"></mapgis-web-map>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const map = new zondy.Map()

function handLoad(_payload) {
  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)
}
</script>
