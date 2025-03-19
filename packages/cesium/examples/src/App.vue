<template>
  <a-config-provider
    :theme="{
      algorithm: theme.darkAlgorithm
    }"
  >
    <theme-provider>
      <a-layout>
        <a-layout-header class="layout-header-wrapper">
          <div class="logo-wrapper">
            <img class="logo" src="/logo.png" />
            <span class="title">MapGIS Client-Vue-Cesium</span>
          </div>
          <div class="right-content">
            <a-space size="0">
              <div class="item">
                <a href="/mapgis-client-vue-cesium-docs" target="_blank">文档</a>
              </div>
              <div class="item">
                <a href="/storybook" target="_blank">Storybook</a>
              </div>
            </a-space>
          </div>
        </a-layout-header>
        <a-layout-content style="height: calc(100vh - 48px)">
          <mapgis-web-scene @load="handLoad" />
        </a-layout-content>
      </a-layout>
    </theme-provider>
  </a-config-provider>
</template>

<script setup lang="ts">
import { theme } from 'ant-design-vue'
import { Zondy } from '@mapgis/webclient-common'

function handLoad(payload) {
  const sceneView = payload.sceneView
  // 直接从sceneView上获取map对象
  const { map } = sceneView

  // 添加天地图
  const tiandituImg = globalThis.getServiceURL('tiandituImg')
  const baseLayer = new Zondy.Layer.WMTSLayer({ ...tiandituImg })
  map.add(baseLayer)

  sceneView.flyTo({
    center: [113, 30, 20000000]
  })
}
</script>

<style lang="less" scoped>
.layout-header-wrapper {
  padding: 0 16px;
  height: 48px;
  line-height: 48px;
  display: flex;
  background-color: var(--mapgis-color-bg-layout);
  .logo-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    .logo {
      height: 40px;
    }
    .title {
      font-size: 20px;
      padding-left: 16px;
    }
  }
  .right-content {
    .item {
      padding: 0 10px;
      a {
        color: var(--mapgis-color-text);
      }
      &:hover {
        background: var(--mapgis-color-bg-container);
      }
    }
  }
}
</style>
