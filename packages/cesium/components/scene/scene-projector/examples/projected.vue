<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-scene-projector class="mapgis-component-panel" v-bind="props"></mapgis-3d-scene-projector>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const props = {
  projectors: [
    {
      id: 'c4ef91fb-9013-4228-9a6e-d9b9f83e641e',
      name: '测试',
      projectorList: [
        {
          id: '51a3346c-5023-47f4-81f5-26323ca043db',
          name: 'newProjector1',
          isProjected: false,
          projectorType: 'video',
          videoSource: {
            protocol: 'mp4',
            videoUrl: `${window.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/NoneSpatialData/video/scenePro.mp4`
          },
          renderType: 0,
          cameraPosition: {
            x: 114.40164937713132,
            y: 30.46714056805243,
            z: 39.934
          },
          orientation: {
            heading: 215.9916464395601,
            pitch: 2.6396534507647087,
            roll: 0
          },
          horizontAngle: 20,
          verticalAngle: 20,
          pass: 11,
          hintLineVisible: true,
          areaCoords: [],
          heightReference: 2,
          offsetHeight: 5
        },
        {
          id: '00a6d583-7846-4bd4-93af-02f4dbd59179',
          name: 'newProjector2',
          isProjected: false,
          projectorType: 'video',
          videoSource: {
            protocol: 'mp4',
            videoUrl: `${window.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/NoneSpatialData/video/scenePro.mp4`
          },
          renderType: 0,
          cameraPosition: {
            x: 114.4016932854288,
            y: 30.467140156000063,
            z: 40.828
          },
          orientation: {
            heading: 189.8084383135318,
            pitch: -29.403417851574677,
            roll: 0
          },
          horizontAngle: 20,
          verticalAngle: 20,
          pass: 11,
          hintLineVisible: true,
          areaCoords: [],
          heightReference: 2,
          offsetHeight: 5
        },
        {
          id: '553a2aa0-b5a1-45fd-98be-d550610e8624',
          name: 'newProjector3',
          isProjected: false,
          projectorType: 'video',
          videoSource: {
            protocol: 'mp4',
            videoUrl: `${window.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/NoneSpatialData/video/scenePro.mp4`
          },
          renderType: 1,
          cameraPosition: {
            x: 0,
            y: 0,
            z: 0
          },
          orientation: {
            heading: 0,
            pitch: 0,
            roll: 0
          },
          horizontAngle: 20,
          verticalAngle: 20,
          pass: 11,
          hintLineVisible: true,
          areaCoords: [
            {
              x: -2273198.673750592,
              y: 5010696.3891464025,
              z: 3215036.3213368366
            },
            {
              x: -2273155.4983391785,
              y: 5010703.6673398595,
              z: 3215055.376625195
            }
          ],
          heightReference: 2,
          offsetHeight: 5,
          areaType: 'rectangle'
        },
        {
          id: 'b0b6fd12-5148-4d32-aa82-75d9134ff196',
          name: 'newProjector4',
          isProjected: false,
          projectorType: 'video',
          videoSource: {
            protocol: 'mp4',
            videoUrl: `${window.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/NoneSpatialData/video/scenePro.mp4`
          },
          renderType: 1,
          cameraPosition: {
            x: 0,
            y: 0,
            z: 0
          },
          orientation: {
            heading: 0,
            pitch: 0,
            roll: 0
          },
          horizontAngle: 20,
          verticalAngle: 20,
          pass: 11,
          hintLineVisible: true,
          areaCoords: [
            {
              x: -2273171.785953127,
              y: 5010645.418578011,
              z: 3215134.1099729966
            },
            {
              x: -2273199.9957369803,
              y: 5010678.432139026,
              z: 3215063.191710984
            },
            {
              x: -2273222.304570971,
              y: 5010666.514930772,
              z: 3215065.9724589097
            },
            {
              x: -2273202.993188191,
              y: 5010631.000149105,
              z: 3215134.5133456164
            },
            {
              x: -2273202.993188191,
              y: 5010631.000149105,
              z: 3215134.5133456164
            },
            {
              x: -2273171.785953127,
              y: 5010645.418578011,
              z: 3215134.1099729966
            }
          ],
          heightReference: 2,
          offsetHeight: 5,
          areaType: 'polygon'
        }
      ]
    }
  ],
  defaultSelectedLayerId: 'c4ef91fb-9013-4228-9a6e-d9b9f83e641e',
  modelUrl: `${window.SERVERS_CONFIG.FILE_SERVER_BASE_URL}/3DData/Model/glb/Cesium_Camera.glb`,
  modelScale: 0.5
}

function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView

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
