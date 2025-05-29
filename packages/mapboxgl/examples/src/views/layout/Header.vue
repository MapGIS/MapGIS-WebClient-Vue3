<template>
  <a-layout-header class="layout-header-wrapper">
    <div class="logo-wrapper">
      <img class="logo" src="/logo.png" />
      <span class="title">MapGIS WebClient-Vue3-MapboxGL</span>
    </div>
    <div class="right-content">
      <a-space size="0">
        <div class="item">
          <ThemeSetting></ThemeSetting>
        </div>
        <div class="item">
          <a href="/mapgis-webclient-vue3-mapboxgl-docs" target="_blank">文档</a>
        </div>
        <div class="item">
          <a href="/storybook" target="_blank">Storybook</a>
        </div>
      </a-space>
    </div>
  </a-layout-header>
</template>

<script setup lang="ts" name="LayoutHeader">
import ThemeSetting from '../../components/ThemeSetting/index.vue'
</script>

<style lang="less" scoped>
.layout-header-wrapper {
  padding: 0 16px;
  height: 48px;
  line-height: 48px;
  display: flex;
  background-color: var(--mapgis-color-bg-layout);
  z-index: 1;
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
