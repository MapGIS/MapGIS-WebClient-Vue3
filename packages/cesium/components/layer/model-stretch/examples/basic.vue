<template>
  <mapgis-web-scene @load="handLoad">
    <mapgis-3d-model-stretch
      :layerID="layerID"
      class="mapgis-component-panel"
      style="top: 10px; left: 10px"
    ></mapgis-3d-model-stretch>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

// 模型缓存图层ID
const layerID = 'M3DModelCacheLayer'

function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView
  const viewer = sceneView.getInnerView()
  // 隐藏球体，使得示例显示效果更好
  viewer.scene.globe.show = false

  // 添加天地图底图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  // 添加模型缓存图层
  const zondyBuilding = globalThis.getServiceURL('zondyBuilding')
  map.add(
    new zondy.layer.M3DModelCacheLayer({
      // 模型缓存图层ID
      id: layerID,
      // 服务基地址
      url: zondyBuilding.url,
      // 初始化参数
      extensionOptions: {
        // 开启自动跳转
        autoReset: true
      }
    })
  )
}
</script>
