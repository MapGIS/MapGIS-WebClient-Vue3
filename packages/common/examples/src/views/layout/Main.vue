<template>
  <a-layout>
    <a-layout-content class="layout-content-wrapper">
      <div class="web-view-wrapper">
        <component :is="viewComponentName" :key="viewComponentName" :statusbar="true" :map="map" @load="handleLoad">
          <keep-alive>
            <component
              :is="featureComponentName"
              v-if="featureComponentName"
              :key="featureComponentName"
              v-drag
              :class="hasComponentPanel ? 'mapgis-component-panel' : 'mapgis-component-position'"
            />
          </keep-alive>
        </component>
        <keep-alive>
          <component
            :is="addDataComponent"
            v-if="addDataComponent"
            @cancal="addDataComponent = null"
            @ok="handleAddCustomData"
          />
        </keep-alive>
      </div>
      <div class="left-sider-wrapper">
        <div :class="['left-sider-content', collapsed && 'collapsed']">
          <a-menu mode="inline" :inline-collapsed="collapsed" :selectable="false">
            <a-sub-menu key="data" title="数据">
              <template #icon>
                <mapgis-ui-icon-identity :icon="allIcon.dataIcon" class="menu-item-icon" />
              </template>
              <a-sub-menu v-for="services in servicesConfig" :key="services.id" :title="services.title">
                <a-menu-item
                  v-for="service in services.children"
                  :key="service.id"
                  :title="service.title"
                  class="menu-item-wrapper"
                  style="height: 90px; cursor: pointer"
                  @click="handleAddService(service)"
                >
                  <span class="menu-item-content">
                    <div style="position: relative">
                      <img :src="service.thumbnail" :class="['img', service.state ? 'item-open' : '']" />
                      <a-popconfirm
                        title="确定删除该数据吗?"
                        ok-text="确认"
                        cancel-text="取消"
                        @confirm="handleDeleteService(service)"
                      >
                        <div v-show="service.state" class="item-close-wrapper" @click.stop="">
                          <CloseOutlined class="item-close-icon" />
                        </div>
                      </a-popconfirm>
                    </div>
                    <span>{{ service.title }}</span>
                  </span>
                </a-menu-item>
              </a-sub-menu>
              <a-sub-menu key="custom" title="自定义">
                <a-menu-item
                  v-for="service in customDataConfig"
                  :key="service.id"
                  :title="service.title"
                  class="data-item-wrapper"
                >
                  <div class="date-item-content">
                    <span class="date-item-content-name">{{ service.title }}</span>
                    <a-popconfirm
                      title="确定删除该数据吗?"
                      ok-text="确认"
                      cancel-text="取消"
                      @confirm="handleDeleteCustomData(service)"
                    >
                      <CloseCircleOutlined class="date-item-content-delete" @click.stop="" />
                    </a-popconfirm>
                  </div>
                </a-menu-item>
                <a-menu-item title="添加数据" class="data-item-wrapper">
                  <a-button style="width: 100%" @click="addDataComponent = addDataComponent === null ? AddData : null">
                    <template #icon>
                      <PlusOutlined />
                    </template>
                    添加数据
                  </a-button>
                </a-menu-item>
              </a-sub-menu>
            </a-sub-menu>
          </a-menu>
          <a-menu mode="inline" :inline-collapsed="collapsed" :selectable="false">
            <a-sub-menu v-for="components in componentsConfig" :key="components.id" :title="components.name">
              <template #icon>
                <mapgis-ui-icon-identity :icon="allIcon[components.icon + 'Icon']" class="menu-item-icon" />
              </template>
              <a-menu-item
                v-for="component in components.children"
                :key="component.component"
                :title="component.name"
                class="menu-item-wrapper"
                style="height: 90px; cursor: pointer"
                @click="handleOpenOrCloseComponent(component.component)"
              >
                <span class="menu-item-content">
                  <img
                    :src="component.thumbnail"
                    :class="['img', 'has-border', component.component === featureComponentName ? 'item-open' : '']"
                  />
                  <span>{{ component.name }}</span>
                </span>
              </a-menu-item>
            </a-sub-menu>
          </a-menu>
          <a-menu mode="inline" :inline-collapsed="collapsed" class="left-sider-content-margin"> </a-menu>
        </div>
        <div mode="inline" class="left-sider-collapsed-trigger" @click="toggleCollapsed">
          <MenuUnfoldOutlined v-if="collapsed" />
          <MenuFoldOutlined v-else />
        </div>
      </div>
      <div class="engine-select-wrapper">
        <a-radio-group v-model:value="engine" button-style="solid">
          <a-radio-button value="leaflet">leaflet</a-radio-button>
          <a-radio-button value="mapboxgl">mapboxgl</a-radio-button>
          <a-radio-button value="cesium">cesium</a-radio-button>
        </a-radio-group>
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, shallowRef, onMounted, computed, watch } from 'vue'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  CloseOutlined,
  PlusOutlined,
  CloseCircleOutlined
} from '@ant-design/icons-vue'
import {
  LayerType,
  LayerEventType,
  Map,
  IGSMapImageLayer,
  IGSFeatureLayer,
  IGSTileLayer,
  IGSVectorTileLayer,
  IGSImageryLayer,
  WMSLayer,
  WMTSLayer,
  ArcGISMapImageLayer,
  GeoJSONLayer,
  IGSSceneLayer,
  M3DModelCacheLayer,
  Cesium3DTilesCacheLayer,
  TerrainCacheLayer
} from '@mapgis/webclient-common'
import allIcon from '../../icons'
import AddData from '../../components/AddData/index.vue'

defineOptions({
  name: 'LayoutMain'
})

let baseView
const map = new Map()
// 数据服务配置
const servicesConfig = globalThis.getServciesConfig()
// 功能组件配置
const componentsConfig = globalThis.COMPONENTS_CONFIG
// 是否收缩
const collapsed = ref(false)
// 功能组件名称
const featureComponentName = ref('')
// 添加数据组件名称
const addDataComponent = shallowRef(null)
// 自定义数据配置
const customDataConfig = ref(JSON.parse(localStorage.getItem('common-custom-data')) || [])
// 无面板基于位置的组件名称列表
let positionComponentNames = ['MapgisZoom', 'MapgisScale', 'MapgisPick']
// 引擎类型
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

const hasComponentPanel = computed(() => {
  return !positionComponentNames.includes(featureComponentName.value)
})

watch(
  () => collapsed.value,
  val => {
    document.documentElement.style.setProperty('--mapgis-attribute-table-container-left-width', val ? '48px' : '240px')
  },
  {
    immediate: true
  }
)

onMounted(() => {
  init()
})

function handleLoad(payload) {
  const sceneViewCesium = payload.sceneViewCesium
  const mapViewMapboxgl = payload.mapViewMapboxgl
  const mapViewLeaflet = payload.mapViewLeaflet

  if (sceneViewCesium) {
    sceneViewCesium.flyTo({
      center: [113, 30, 20000000]
    })

    baseView = sceneViewCesium
  } else if (mapViewMapboxgl) {
    mapViewMapboxgl.flyTo({
      center: [113, 30],
      zoom: 2
    })

    baseView = mapViewMapboxgl
  } else if (mapViewLeaflet) {
    mapViewLeaflet.flyTo({
      center: [113, 30],
      zoom: 2
    })

    baseView = mapViewLeaflet
  }
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
}

function handleOpenOrCloseComponent(componentName) {
  if (componentName === featureComponentName.value) {
    featureComponentName.value = ''
    return
  }
  featureComponentName.value = componentName
}

function init() {
  // 初始化数据服务
  servicesConfig.forEach(item => {
    if (item.children && item.children.length > 0) {
      item.children.forEach(service => {
        if (service.state) {
          _addService({ ...service, jump: false })
        }
      })
    }
  })
  customDataConfig.value.forEach(item => {
    handleAddService(item)
  })
}

function handleAddService(service) {
  service.state = 1
  _addService(service)
}

function handleDeleteService(service) {
  service.state = 0
  _deleteService(service)
}

function handleAddCustomData(data) {
  customDataConfig.value.push(data)

  // 保存计数到本地存储
  localStorage.setItem('common-custom-data', JSON.stringify(customDataConfig.value))

  handleAddService(data)
  addDataComponent.value = null
}

function handleDeleteCustomData(data) {
  const index = customDataConfig.value.findIndex(item => item.id === data.id)

  if (index > -1) {
    customDataConfig.value.splice(index, 1)
  }

  // 保存计数到本地存储
  localStorage.setItem('common-custom-data', JSON.stringify(customDataConfig.value))

  handleDeleteService(data)
}

function _addService(service) {
  let layer = map.findLayerById(service.id)

  if (!layer) {
    const options = { ...service }

    switch (service.type) {
      // MapGIS 地图服务
      case LayerType.IGSMapImage:
        layer = new IGSMapImageLayer({
          ...options
        })
        break
      // MapGIS 要素图层
      case LayerType.IGSFeature:
        layer = new IGSFeatureLayer({ ...options })
        break
      // MapGIS 瓦片服务
      case LayerType.IGSTile:
        layer = new IGSTileLayer({
          ...options
        })
        break
      // MapGIS 矢量瓦片服务
      case LayerType.IGSVectorTile:
        layer = new IGSVectorTileLayer({
          ...options
        })
        break
      // MapGIS 影像服务
      case LayerType.IGSImage:
        layer = new IGSImageryLayer({
          ...options
        })
        break
      // OGC WMS
      case LayerType.WMS:
        layer = new WMSLayer({
          ...options
        })
        break
      // OGC WMTS
      case LayerType.WMTS:
        layer = new WMTSLayer({
          ...options
        })
        break
      // ArcGIS 地图服务
      case LayerType.ArcGISMapImage:
        layer = new ArcGISMapImageLayer({ ...options })
        break
      // GeoJSON
      case LayerType.GeoJSON:
        layer = new GeoJSONLayer({ ...options })
        break
      // MapGIS 场景服务
      case LayerType.IGSScene:
        layer = new IGSSceneLayer({
          ...options
        })
        break
      // MapGIS M3D服务
      case LayerType.M3DModelCache:
        options.extensionOptions = {
          autoReset: _isAutoJump(service)
        }
        layer = new M3DModelCacheLayer({
          ...options
        })
        break
      // 3D Tiles服务
      case LayerType.cesium3DTilesModelCache:
        options.extensionOptions = {
          autoReset: _isAutoJump(service)
        }
        layer = new Cesium3DTilesCacheLayer({
          ...options
        })
        break
      // 地形缓存服务
      case LayerType.terrain:
        // 删除已加载的地形
        _clearTerrain()
        // 添加新的地形
        layer = new TerrainCacheLayer({
          ...options
        })
        break
      default:
        break
    }

    if (layer) {
      map.add(layer)

      layer.on(LayerEventType.layerViewCreated, () => {
        _jumpService(service)
      })
    }
  } else {
    _jumpService(service)
  }
}

function _deleteService(service) {
  const layer = map.findLayerById(service.id)

  if (layer) {
    map.remove(layer)
  }
}

// 清空地形
function _clearTerrain() {
  map.layers.items.forEach(layer => {
    if (layer.type === LayerType.terrain) {
      map.remove(layer)
      servicesConfig.forEach(item => {
        if (item.children && item.children.length > 0) {
          item.children.forEach(service => {
            if (service.id === layer.id) {
              service.state = 0
            }
          })
        }
      })
    }
  })
}

function _jumpService(service) {
  let layer = map.findLayerById(service.id)

  if (service.jump !== undefined) {
    if (typeof service.jump === 'object') {
      baseView.flyTo({
        ...service.jump
      })
    } else if (typeof service.jump === 'boolean') {
      if (service.jump) {
        baseView.goTo({
          layer
        })
      }
    }
  } else {
    baseView.goTo({
      layer
    })
  }
}

function _isAutoJump(service) {
  if (service.jump !== undefined) {
    if (typeof service.jump === 'boolean' && service.jump) {
      return true
    }
    return false
  } else {
    return true
  }
}
</script>

<style lang="less" scoped>
.layout-content-wrapper {
  position: relative;
  overflow: hidden;
  height: calc(100vh - 48px);
  .web-view-wrapper {
    position: fixed;
    width: 100vw;
    height: 100vh;
    top: 0;
    left: 0;
    :deep(.cesium-performanceDisplay-defaultContainer) {
      top: 64px;
      right: 16px;
    }
  }
  .left-sider-wrapper {
    position: fixed;
    left: 0px;
    top: 48px;
    bottom: 0px;
    z-index: 1;
    display: flex;
    .left-sider-content {
      height: calc(100vh - 80px);
      overflow-x: hidden;
      overflow-y: auto;
      width: 240px;
      display: flex;
      flex-direction: column;
      &.collapsed {
        width: 48px;
      }
      :deep(.ant-menu-root) {
        border-inline-end: none;
      }
      :deep(.ant-menu-inline) {
        border-inline-end: none;
        &-collapsed {
          width: 48px;
        }
      }
      &-margin {
        flex: 1;
        background-color: var(--mapgis-color-bg-container);
      }
      .menu-item-icon {
        width: 14px;
        height: 14px;
        :deep(.svg-icon) {
          width: unset !important;
          height: unset !important;
        }
      }
    }
    .left-sider-collapsed-trigger {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 32px;
      line-height: 32px;
      text-align: center;
      width: 100%;
      cursor: pointer;
      background: var(--mapgis-color-bg-container);
      &:hover {
        color: var(--mapgis-color-primary);
      }
    }
  }
  .mapgis-component-panel {
    position: absolute;
    top: 128px;
    right: 16px;
    width: 280px;
    max-height: calc(100% - 158px);
    z-index: 1000;
    border-radius: 4px;
    padding: 12px;
    overflow: auto;
    background-color: var(--mapgis-color-bg-container);
  }
  .mapgis-component-position {
    position: absolute;
    top: 128px;
    right: 16px;
    z-index: 1000;
  }
  .engine-select-wrapper {
    position: fixed;
    right: 16px;
    bottom: 46px;
    z-index: 1000;
    display: flex;
  }
}
</style>

<style lang="less">
.ant-menu {
  .ant-menu-item.menu-item-wrapper {
    padding: 0px !important;
    .menu-item-content {
      position: relative;
      display: flex;
      justify-content: center;
      flex-direction: column;
      justify-self: center;
      align-items: center;
      .img {
        width: 98px;
        height: 72px;
        border-radius: 4px;
        &.has-border {
          border-radius: 4px;
          border: 1px solid var(--mapgis-color-border-secondary);
        }
        &.item-open {
          border: 2px solid var(--mapgis-color-primary);
        }
      }
      > span {
        font-size: 13px;
        line-height: 16px;
        padding: 0px 8px;
        width: 100%;
        text-align: center;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .item-close-wrapper {
        width: 18px;
        height: 18px;
        border-bottom-left-radius: 18px;
        border-top-right-radius: 2px;
        background: var(--mapgis-color-bg-container);
        position: absolute;
        top: 0;
        right: 0;
        line-height: 1;
        padding: 2px 0 0 4px;
        box-sizing: border-box;
        transition: background-color 0.2s ease-in-out;
        cursor: pointer;
        font-size: 10px;
        &:hover {
          background-color: var(--mapgis-color-error);
        }
        .item-close-icon {
          font-size: 12px;
        }
      }
    }
    &:hover {
      background-color: transparent !important;
      .menu-item-content {
        .img {
          border: 2px solid var(--mapgis-color-primary);
        }
      }
    }
  }
  .ant-menu-item.data-item-wrapper {
    padding: 0px 15px 0px 64px !important;
    .date-item-content {
      display: flex;
      font-size: 13px;
      &-name {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      &-delete {
        cursor: pointer;
        &:hover {
          color: var(--mapgis-color-error);
        }
      }
    }
    &:hover {
      background-color: var(--mapgis-color-bg-text-hover) !important;
    }
  }
}
</style>

<style lang="less">
:root {
  --mapgis-attribute-table-container-left-width: 48px;
}

.map-attribute-table-container {
  width: calc(100% - var(--mapgis-attribute-table-container-left-width)) !important;
  left: var(--mapgis-attribute-table-container-left-width) !important;
  right: 0 !important;
  transform: unset !important;
}
</style>
