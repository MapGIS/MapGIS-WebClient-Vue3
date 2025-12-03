<template>
  <mapgis-web-map @load="handleLoad">
    <mapgis-map-compare class="mapgis-component-panel"></mapgis-map-compare>
  </mapgis-web-map>
</template>

<script setup lang="ts">
import { zondy, LayerEventType } from '@mapgis/webclient-common'

function handleLoad(payload) {
  const mapViewMapboxgl = payload.mapViewMapboxgl
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加hubei4326VectorTile
  const hubei4326VectorTile = globalThis.getServiceURL('hubei4326VectorTile')
  const hubei4326VectorTileLayer = new zondy.layer.IGSVectorTileLayer({ ...hubei4326VectorTile })
  map.add(hubei4326VectorTileLayer)

  // 添加hubei4326WMTS
  const hubei4326WMTS = globalThis.getServiceURL('hubei4326WMTS')
  const hubei4326WMTSLayer = new zondy.layer.WMTSLayer({ ...hubei4326WMTS })
  map.add(hubei4326WMTSLayer)

  hubei4326WMTSLayer.on(LayerEventType.layerViewCreated, result => {
    mapViewMapboxgl.goTo({
      layer: result.layer
    })
  })
}
</script>
