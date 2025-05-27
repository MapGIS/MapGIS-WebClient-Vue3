<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-basic-measure :engine="engine" class="mapgis-component-panel"></mapgis-basic-measure>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid" @change="engineChange">
        <a-radio-button :value="EngineEnum.MapboxGL">mapboxgl</a-radio-button>
        <a-radio-button :value="EngineEnum.Cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
  </component>
</template>

<script setup lang="ts">
import { zondy, Map } from '@mapgis/webclient-common'
import { ref, reactive, provide } from 'vue'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

let view = reactive({})
const map = reactive(new Map())
// 引擎类型
let engine = ref(EngineEnum.Cesium)

let hasLayer = ref(false)

// 视图组件名称
let viewComponentName = ref('MapgisWebScene')

function handLoad(payload) {
  if (engine.value === 'cesium') {
    provide('view', payload.sceneView)
  } else if (engine.value === 'mapboxgl') {
    provide('view', payload.mapView)
  }
  if (!hasLayer.value) {
    // 添加天地图
    const tiandituImg = globalThis.getServiceURL('tiandituImg')
    const baseLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(baseLayer)
    hasLayer.value = true
  }
}

function engineChange() {
  if (engine.value === EngineEnum.Cesium) {
    viewComponentName.value = 'MapgisWebScene'
  } else if (engine.value === EngineEnum.MapboxGL) {
    viewComponentName.value = 'MapgisWebMap'
  }
}
</script>

<style lang="less" scoped>
.engine-select-wrapper {
  position: absolute;
  right: 6px;
  bottom: 6px;
  z-index: 1000;
  display: flex;
}
</style>
