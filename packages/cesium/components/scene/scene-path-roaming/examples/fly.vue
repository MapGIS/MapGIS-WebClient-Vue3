<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-scene-path-roaming
      class="mapgis-component-panel"
      :paths="paths"
      :models="models"
    ></mapgis-3d-scene-path-roaming>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const paths = [
  {
    id: '6e8483e1-e0ed-45cd-8912-49c951cba7f4',
    baseInfo: {
      name: '路线',
      coordinates: [
        { x: 120.96144802774623, y: 23.488796609325565, z: 9000 },
        { x: 121.18949251259373, y: 23.618491557566376, z: 5000 },
        { x: 121.33827000327243, y: 23.725887297550766, z: 5500 }
      ]
    },
    params: {
      speed: 2880,
      elevationType: 'addition',
      exHeight: 0,
      heading: 90,
      pitch: 0,
      range: 800,
      animationType: 2,
      interpolationAlgorithm: 'LagrangePolynomialApproximation',
      isLoop: true,
      showPath: true,
      showInfo: true,
      modelUrl: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/TravelPlane.glb`,
      firstPersonCameraFocusOffset: {
        offsetX: 58,
        offsetY: 0,
        offsetZ: 61
      },
      modelScale: 30,
      modelOffset: {
        offsetX: 0,
        offsetY: 0,
        offsetZ: 0
      },
      modelHeading: 0,
      modelPitch: 0,
      modelRoll: 0
    }
  }
]

const models = [
  {
    label: '飞机',
    value: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/TravelPlane.glb`,
    firstPersonCameraFocusOffset: { offsetX: 58, offsetY: 0, offsetZ: 61 }
  }
]

function handleLoad(payload) {
  const map = payload.map

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加台湾地形
  const taiwanTerrain = globalThis.getServiceURL('taiwanTerrain')
  const taiwanTerrainLayer = new zondy.layer.IGSSceneLayer({ ...taiwanTerrain })
  map.add(taiwanTerrainLayer)
}
</script>
