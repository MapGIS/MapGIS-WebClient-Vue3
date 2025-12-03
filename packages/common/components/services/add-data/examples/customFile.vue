<template>
  <component :is="viewComponentName" :key="viewComponentName" :map="map" @load="handleLoad">
    <mapgis-add-data
      class="mapgis-component-panel"
      ref="addDataRef"
      :fileItems="fileItems"
      @customFileInfo="handleCustomFileInfo"
      @addCustomLayer="handleAddCustomLayer"
      @removeCustomLayer="handleRemoveCustomLayer"
    >
      <template #customUploadDragger>
        <a-form-item label="上传服务地址">
          <a-input v-model:value="state.action" placeholder="请输入上传服务地址" />
        </a-form-item>
        <a-form-item label="文件基地址">
          <a-input v-model:value="state.baseUrl" placeholder="请输入文件基地址" />
        </a-form-item>
        <a-upload-dragger name="file" :action="state.action" :accept="state.accept" drag @change="fileUploadChange">
          <div class="upload-content">
            <a-tooltip slot="tip" placement="top">
              <template slot="title">
                <span>{{ state.uploadDraggerTip }}</span>
              </template>
              <mapgis-ui-iconfont type="mapgis-upload" :style="{ fontSize: '36px' }" />
              <p>{{ state.uploadDraggerLabel }}</p>
            </a-tooltip>
          </div>
        </a-upload-dragger>
      </template>
    </mapgis-add-data>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { WMTSLayer, Map, LayerType, LayerEventType } from '@mapgis/webclient-common'
import CustomCZMLLayer from './CustomCzmlLayer.ts'

const props = reactive({})

const map = new Map()

let engine = ref('cesium')

const viewComponentName = computed(() => {
  switch (engine.value) {
    case 'cesium':
      return 'MapgisCesiumWebScene'
  }

  return ''
})

const addDataRef = ref()

const fileItems = [
  {
    id: '6X'
  },
  {
    id: LayerType.GeoJSON,
    label: 'GeoJSON数据',
    accept: '.json,.geojson'
  },
  {
    id: 'czml',
    label: 'CZML数据',
    accept: '.czml'
  }
]

// 状态数据
const state = reactive({
  // 上传区域提示文本
  uploadDraggerLabel: '单击或将文件拖到该区域以上传',
  // 上传文件命名规则提示
  uploadDraggerTip: `文件名不能包含下列任何字符：.\\*/:'?"<>|%#$&()_+=@《》{}[]~^`,
  accept: '*',
  action: undefined,
  fileInfo: undefined,
  baseUrl: ''
})

let innerViewer

let customLayer

let innerLayer

function handleLoad(payload) {
  const sceneView = payload.sceneView

  innerViewer = sceneView.getInnerView()

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  let tiandituImgLayer = map.findLayerById(tiandituImg.id)
  if (!tiandituImgLayer) {
    tiandituImgLayer = new WMTSLayer({ ...tiandituImg })
    map.add(tiandituImgLayer)
  }
  if (sceneView) {
    sceneView.flyTo({
      center: [112.246, 31.072, 12000000]
    })
  }
}

function handleCustomFileInfo(fileInfo) {
  state.fileInfo = fileInfo
  const { type } = fileInfo
  const fileItem = fileItems.find(item => item.id === type)
  if (fileItem) {
    state.accept = fileItem.accept
  }
}

function fileUploadChange(info) {
  if (info.file.status === 'done') {
    state.fileInfo.url = `${state.baseUrl}${info.file.response.url}`
    addDataRef.value.setFileParams(state.fileInfo)
  }
}

function handleAddCustomLayer(layer) {
  const { url, type, visible, id } = layer
  // 创建CustomCZMLLayer图层实例。
  customLayer = new CustomCZMLLayer({
    id,
    url,
    type,
    visible
  })
  // 初始化自定义图层相关的事件
  initCustomLayerEvent()
  // map中加载自定义图层
  map.add(customLayer)
}

// 初始化自定义图层相关的事件
function initCustomLayerEvent() {
  // 图层添加事件
  customLayer.on(LayerEventType.layerAdd, function (event) {
    addInnerLayer()
  })
  // 图层移除事件
  customLayer.on(LayerEventType.layerRemove, function (event) {
    removeInnerLayer()
  })
}

// 引擎中添加（自定义图层对应的）引擎图层innerLayer。
function addInnerLayer() {
  return new Promise(function (resolve, reject) {
    innerViewer.dataSources.add(Cesium.CzmlDataSource.load(customLayer.url)).then(dataSource => {
      innerLayer = dataSource
      resolve(dataSource)
    })
  })
}

// 引擎中移除（自定义图层对应的）引擎图层innerLayer。
function removeInnerLayer() {
  if (innerViewer && innerLayer) {
    innerViewer.dataSources.remove(innerLayer)
  }
}

function handleRemoveCustomLayer(layer) {
  const findLayer = map.findLayerById(layer.id)
  if (findLayer) {
    map.remove(findLayer)
  }
}
</script>
