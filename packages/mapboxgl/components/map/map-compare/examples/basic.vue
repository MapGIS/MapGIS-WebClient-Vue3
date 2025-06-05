<template>
  <div class="compare-example">
    <mapgis-web-map v-bind="$attrs" @load="handLoad">
      <mapgis-map-compare class="mapgis-component-panel"></mapgis-map-compare>
    </mapgis-web-map>
  </div>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

function handLoad(payload) {
  const mapView = payload.mapView
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加矢量瓦片
  const hubei4326VectorTile = globalThis.getServiceURL('hubei4326VectorTile')
  const hubei4326VectorTileLayer = new zondy.layer.IGSVectorTileLayer({ ...hubei4326VectorTile })
  map.add(hubei4326VectorTileLayer)

  // 添加瓦片
  const HuBei4326 = globalThis.getServiceURL('HuBei_4326')
  const HuBei4326Layer = new zondy.layer.WMTSLayer({ ...HuBei4326 })
  map.add(HuBei4326Layer)

  HuBei4326Layer.on('layerview-created', result => {
    mapView.flyTo({
      extent: result.layer.extent
    })
  })
}
</script>

<style lang="less" scoped>
.compare-example {
  position: relative;
  height: 480px !important;
  width: 100%;
}
</style>
