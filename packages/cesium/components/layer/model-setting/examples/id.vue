<template>
  <mapgis-web-scene @load="handleLoad">
    <mapgis-3d-model-setting
      :layerId="layerId"
      sublayerId="0"
      class="mapgis-component-panel"
      :show-popup="true"
      :show-model-switch="true"
    ></mapgis-3d-model-setting>
  </mapgis-web-scene>
</template>

<script setup lang="ts">
import { zondy } from '@mapgis/webclient-common'

const layerId = 'dizhiti'

function handleLoad(payload) {
  const map = payload.map
  const viewer = payload.viewer

  // 隐藏球体，使得示例显示效果更好
  viewer.scene.globe.show = false

  // 添加地质体模型
  const dizhiti = globalThis.getServiceURL(layerId)
  dizhiti.extensionOptions = {
    autoReset: true,
    hasSectionGeometry: true
  }
  const dizhitiLayer = new zondy.layer.IGSSceneLayer({ ...dizhiti })
  map.add(dizhitiLayer)
}
</script>
