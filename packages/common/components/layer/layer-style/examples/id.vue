<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handLoad">
    <mapgis-layer-style :layerId="layerId" class="mapgis-component-panel"></mapgis-layer-style>
    <div class="engine-select-wrapper">
      <a-radio-group v-model:value="engine" button-style="solid">
        <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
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

const layerId = 'hubei4326FeatureV2'

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'mapboxgl':
      return 'MapgisMapboxglWebMap'
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

function handLoad(payload) {
  const sceneView = payload.sceneView
  const mapView = payload.mapView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new zondy.layer.WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }

  // 添加湖北省4326要素服务V2
  const hubei4326FeatureV2 = globalThis.getServiceURL('hubei4326FeatureV2')
  hubei4326FeatureV2.renderer = new zondy.renderer.ClassBreakRenderer({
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
        //匹配到该值后的样式，更多样式详见：《SimpleMarkerSymbol》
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
        //匹配到该值后的样式，更多样式详见：《SimpleMarkerSymbol》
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
        //匹配到该值后的样式，更多样式详见：《SimpleMarkerSymbol》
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
  let hubei4326FeatureV2Layer = map.findLayerById(hubei4326FeatureV2.id)
  if (!hubei4326FeatureV2Layer) {
    hubei4326FeatureV2Layer = new zondy.layer.IGSFeatureLayer({ ...hubei4326FeatureV2 })
    map.add(hubei4326FeatureV2Layer)
  }

  if (sceneView) {
    sceneView.flyTo({
      center: [113, 30, 20000000]
    })
  } else if (mapView) {
    mapView.flyTo({
      center: [113, 30],
      zoom: 8
    })
  }
}
</script>
