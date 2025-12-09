<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-layer-style-range-theme
      v-if="layer"
      class="mapgis-component-panel"
      :layer="layer"
      @rendererChange="handleRendererChange"
    >
    </mapgis-layer-style-range-theme>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
        <a-radio-button value="leaflet">leaflet</a-radio-button>
        <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
        <a-radio-button value="cesium">cesium</a-radio-button>
      </a-radio-group>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { zondy, Map, LayerEventType } from '@mapgis/webclient-common'

const map = new Map()

let engine = ref('cesium')

const layerId = 'hubei4326FeatureV2a'
let layer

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
  const mapViewMapboxgl = payload.mapViewMapboxgl
  const mapViewLeaflet = payload.mapViewLeaflet

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }

  // 添加湖北省4326要素服务
  const hubei4326Feature = globalThis.getServiceURL(layerId)
  let hubei4326FeatureLayer = map.findLayerById(hubei4326Feature.id)
  if (!hubei4326FeatureLayer) {
    hubei4326FeatureLayer = new zondy.layer.IGSFeatureLayer({ ...hubei4326Feature })
    hubei4326FeatureLayer.renderer = new zondy.renderer.ClassBreakRenderer({
      //字段名
      field: 'GDP2016',
      //默认样式
      defaultSymbol: new zondy.symbol.SimpleFillSymbol({
        //填充颜色
        color: new zondy.Color(112, 67, 45, 0.6),
        //点半径
        size: 25,
        //外边线样式
        outline: new zondy.symbol.SimpleLineSymbol({
          //线颜色
          color: new zondy.Color(1, 167, 145, 1),
          //线宽
          width: 1
        })
      }),
      //分段专题图字段样式
      classBreakInfos: [
        {
          // 分段最大值
          minValue: 0,
          // 分段最大值
          maxValue: 100,
          //匹配到该值后的样式
          symbol: new zondy.symbol.SimpleFillSymbol({
            //填充颜色
            color: new zondy.Color(112, 67, 45, 0.6),
            //点半径
            size: 25,
            //外边线样式
            outline: new zondy.symbol.SimpleLineSymbol({
              //线颜色
              color: new zondy.Color(1, 167, 145, 1),
              //线宽
              width: 1
            })
          })
        },
        {
          // 分段最小值
          minValue: 100,
          // 分段最大值
          maxValue: 200,
          //匹配到该值后的样式
          symbol: new zondy.symbol.SimpleFillSymbol({
            //填充颜色
            color: new zondy.Color(228, 67, 45, 0.6),
            //点半径
            size: 25,
            //外边线样式
            outline: new zondy.symbol.SimpleLineSymbol({
              //线颜色
              color: new zondy.Color(1, 167, 145, 1),
              //线宽
              width: 1
            })
          })
        },
        {
          // 分段最小值
          minValue: 200,
          // 分段最大值
          maxValue: 500,
          //匹配到该值后的样式
          symbol: new zondy.symbol.SimpleFillSymbol({
            //填充颜色
            color: new zondy.Color(112, 221, 221, 0.6),
            //点半径
            size: 25,
            //外边线样式
            outline: new zondy.symbol.SimpleLineSymbol({
              //线颜色
              color: new zondy.Color(1, 167, 145, 1),
              //线宽
              width: 1
            })
          })
        }
      ]
    })
    map.add(hubei4326FeatureLayer)

    hubei4326FeatureLayer.on(LayerEventType.layerViewCreated, () => {
      if (sceneViewCesium) {
        sceneViewCesium.flyTo({
          extent: hubei4326FeatureLayer.extent
        })
      } else if (mapViewMapboxgl) {
        mapViewMapboxgl.flyTo({
          extent: hubei4326FeatureLayer.extent
        })
      } else if (mapViewLeaflet) {
        mapViewLeaflet.flyTo({
          extent: hubei4326FeatureLayer.extent
        })
      }
    })
  } else {
    if (sceneViewCesium) {
      sceneViewCesium.flyTo({
        extent: hubei4326FeatureLayer.extent
      })
    } else if (mapViewMapboxgl) {
      mapViewMapboxgl.flyTo({
        extent: hubei4326FeatureLayer.extent
      })
    } else if (mapViewLeaflet) {
      mapViewLeaflet.flyTo({
        extent: hubei4326FeatureLayer.extent
      })
    }
  }

  layer = hubei4326FeatureLayer
}

// 专题图渲染器改变事件
function handleRendererChange(payload) {
  console.log(payload.renderer)
  console.log(payload.rendererJSON)
}
</script>
