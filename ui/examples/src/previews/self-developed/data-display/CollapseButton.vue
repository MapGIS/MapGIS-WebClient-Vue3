<template>
  <div class="collapse-button-preview">
    <h4>原生布局</h4>
    <div class="layout">
      <div class="header">
        <div :class="['top', { collapsed: topCollapsed }]"></div>
        <mapgis-ui-collapse-button v-model:collapsed="topCollapsed" direction="bottom"></mapgis-ui-collapse-button>
      </div>
      <div class="content">
        <div class="left-sider">
          <div :class="['left', { collapsed: leftCollapsed }]"></div>
          <mapgis-ui-collapse-button v-model:collapsed="leftCollapsed" direction="right"></mapgis-ui-collapse-button>
        </div>
        <div class="main"></div>
        <div class="right-sider">
          <mapgis-ui-collapse-button v-model:collapsed="rightCollapsed" direction="left"></mapgis-ui-collapse-button>
          <div :class="['right', { collapsed: rightCollapsed }]"></div>
        </div>
      </div>
      <div class="footer">
        <mapgis-ui-collapse-button v-model:collapsed="bottomCollapsed" direction="top" @change="handleChange">
        </mapgis-ui-collapse-button>
        <div :class="['bottom', { collapsed: bottomCollapsed }]"></div>
      </div>
    </div>
    <br />
    <h4>AndD布局</h4>
    <a-layout style="height: 260px">
      <a-layout-header :class="[{ collapsed: topCollapsed }]"> </a-layout-header>
      <mapgis-ui-collapse-button v-model:collapsed="topCollapsed" direction="bottom"></mapgis-ui-collapse-button>
      <a-layout-content>
        <a-layout style="height: 100%">
          <a-layout-sider :collapsedWidth="0" :trigger="null" :collapsed="leftCollapsed"> </a-layout-sider>
          <mapgis-ui-collapse-button v-model:collapsed="leftCollapsed" direction="right"></mapgis-ui-collapse-button>
          <a-layout-content></a-layout-content>
          <mapgis-ui-collapse-button v-model:collapsed="rightCollapsed" direction="left"></mapgis-ui-collapse-button>
          <a-layout-sider :collapsedWidth="0" :trigger="null" :collapsed="rightCollapsed"> </a-layout-sider>
        </a-layout>
      </a-layout-content>
      <mapgis-ui-collapse-button v-model:collapsed="bottomCollapsed" direction="top" @change="handleChange">
      </mapgis-ui-collapse-button>
      <a-layout-footer :class="[{ collapsed: bottomCollapsed }]"> </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const rightCollapsed = ref(false)
const leftCollapsed = ref(false)
const bottomCollapsed = ref(false)
const topCollapsed = ref(false)

function handleChange(collapsed) {
  console.log(collapsed)
}
</script>

<style lang="less" scoped>
.collapse-button-preview {
  .layout {
    display: flex;
    flex-direction: column;
    .header .top {
      height: 48px;
      background-color: blue;
    }
  }
  .layout .content {
    display: flex;
    flex-direction: row;
    height: 200px;
  }
  .layout .content .left-sider {
    display: flex;
    flex-direction: row;
    .left {
      width: 240px;
      height: 100%;
      background-color: aqua;
    }
  }
  .layout .content .main {
    flex: 1;
    background-color: gray;
  }
  .layout .content .right-sider {
    display: flex;
    flex-direction: row;
    .right {
      width: 160px;
      height: 100%;
      background-color: chocolate;
    }
  }
  .layout .footer .bottom {
    height: 48px;
    background-color: green;
  }
  .collapsed {
    display: none;
  }
}
</style>
