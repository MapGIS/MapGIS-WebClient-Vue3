<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-scene-path-roaming class="mapgis-component-panel" :models="models"></mapgis-3d-scene-path-roaming>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const models = [
  {
    label: '人',
    value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/walk_man.glb`,
    firstPersonCameraFocusOffset: { offsetX: 1, offsetY: 0, offsetZ: 1 }
  },
  {
    label: '卡车',
    value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/CesiumMilkTruck.glb`,
    firstPersonCameraFocusOffset: { offsetX: 1, offsetY: 0, offsetZ: 1 }
  },
  {
    label: '飞机',
    value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/TravelPlane.glb`,
    firstPersonCameraFocusOffset: { offsetX: 58, offsetY: 0, offsetZ: 61 }
  },
  {
    label: '无',
    value: ''
  }
]

function handleLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加中地大楼
  const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
  zondyBuilding.extensionOptions = {
    autoReset: true
  }
  const zondyBuildingLayer = new zondy.layer.M3DModelCacheLayer({ ...zondyBuilding })
  map.add(zondyBuildingLayer)
}
</script>
