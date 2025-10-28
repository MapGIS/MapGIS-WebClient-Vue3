<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-label-style class="mapgis-component-panel" @change="handleLabelChange"></mapgis-label-style>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
        <a-radio-button value="cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { zondy, Map } from '@mapgis/webclient-common'

const map = new Map()

let engine = ref('cesium')

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'leaflet':
      return 'MapgisLeafletWebMap'
    case 'mapboxgl':
      return 'MapgisMapboxglWebMap'
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

function handleLoad(payload) {
  const sceneViewCesium = payload.sceneViewCesium

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }

  // 添加香港注记服务
  const hkPOI = globalThis.getServiceURL('hkPOI')
  hkPOI.scenes = [
    {
      // 设置子图层初始化参数
      sublayers: [
        {
          // 子图层id
          id: '0',
          labelingInfo: [
            new zondy.layer.LabelClass({
              symbol: {
                // 填充颜色 rgba or 16进制颜色
                color: 'rgba(255,255,255,1)',
                // 描边颜色
                haloColor: 'rgba(0,0,0,0.5)',
                // 描边宽度
                haloSize: 2,
                // 行高
                lineHeight: 1.1,
                // 文本间距
                letterSpacing: '2px',
                // 字体样式 参考css
                font: {
                  size: 12,
                  family: '微软雅黑',
                  weight: 'normal',
                  style: 'normal'
                }
              },
              // 渲染方式 1.canvas 2.label 3.ground
              renderMode: 'canvas',
              // 注记位置
              labelPlacement: 'above-center',
              // 缩放
              scale: 1,
              // 注记避让 1.'static'默认避让策略 2.'none' 无避让策略
              deconflictionStrategy: 'static'
            })
          ]
        }
      ]
    }
  ]
  let hkPOILayer = map.findLayerById(hkPOI.id)
  if (!hkPOILayer) {
    hkPOILayer = new zondy.layer.IGSSceneLayer({ ...hkPOI })
    map.add(hkPOILayer)
  }

  if (sceneViewCesium) {
    sceneViewCesium.flyTo(hkPOI.jump)
  }
}

// 注记样式改变事件
function handleLabelChange(payload) {
  console.log(payload.labelsVisible)
  console.log(payload.labelingInfo)
}
</script>
