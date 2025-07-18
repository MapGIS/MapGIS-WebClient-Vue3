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
        { x: 114.40236292253583, y: 30.467541684685752, z: 7.757 },
        { x: 114.40235601894236, y: 30.467060344478742, z: 7.754 },
        { x: 114.40234461893067, y: 30.467021494445113, z: 7.761 },
        { x: 114.40173988579706, y: 30.466584429721795, z: 7.736 },
        { x: 114.40171666784897, y: 30.466560025764846, z: 7.755 },
        { x: 114.40154103726722, y: 30.465940939283282, z: 7.754 },
        { x: 114.40151159959962, y: 30.46593054251423, z: 7.752 },
        { x: 114.40120247484546, y: 30.46593669245097, z: 7.739 },
        { x: 114.40105971023716, y: 30.4659621485004, z: 7.746 },
        { x: 114.40091333394048, y: 30.46597370226045, z: 7.746 },
        { x: 114.40062853623559, y: 30.4659817943608, z: 7.744 },
        { x: 114.4005452878915, y: 30.46600652479512, z: 7.756 },
        { x: 114.4005146226987, y: 30.466049977627183, z: 7.744 },
        { x: 114.40051038466193, y: 30.466136254245704, z: 7.764 },
        { x: 114.40051121910463, y: 30.467559578318074, z: 7.755 },
        { x: 114.4004047519263, y: 30.46756689865623, z: 7.779 },
        { x: 114.40035126973989, y: 30.46760876077098, z: 7.78 },
        { x: 114.40032939191585, y: 30.467669348257253, z: 7.785 },
        { x: 114.4003329849361, y: 30.467927455862664, z: 7.795 }
      ]
    },
    params: {
      speed: 18,
      elevationType: 'addition',
      exHeight: 0,
      heading: 0,
      pitch: 0,
      range: 1,
      animationType: 1,
      interpolationAlgorithm: 'LinearApproximation',
      isLoop: true,
      showPath: true,
      showInfo: true,
      modelUrl: `${globalThis.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/walk_man.glb`,
      firstPersonCameraFocusOffset: {
        offsetX: 0,
        offsetY: 0,
        offsetZ: 0
      },
      modelScale: 2,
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
