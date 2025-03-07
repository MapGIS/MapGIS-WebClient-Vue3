<template>
  <a-layout>
    <a-layout-sider class="layout-sider-wrapper" :trigger="null" :width="width" theme="light">
      <a-tabs v-model:activeKey="activeComponentCategory" tab-position="left" size="small">
        <a-tab-pane
          v-for="componentsCategory in componentsConfig"
          :key="componentsCategory.id"
          :tab="componentsCategory.name"
        >
          <a-menu
            :selectedKeys="menuStates[componentsCategory.id].selectedKeys"
            :openKeys="menuStates[componentsCategory.id].openKeys"
            mode="inline"
            @click="handleComponentPreview(componentsCategory.id, $event)"
          >
            <a-menu-item v-for="componentItem in filterComponents(componentsCategory.groups)" :key="componentItem.id">
              <span :title="componentItem.name">{{ componentItem.id }} {{ componentItem.name }}</span>
            </a-menu-item>
            <a-sub-menu
              v-for="componentsGroup in filterSubComponents(componentsCategory.groups)"
              :key="componentsGroup.id"
            >
              <template #title>
                <span>{{ componentsGroup.name }}</span>
              </template>
              <a-menu-item v-for="componentItem in componentsGroup.components" :key="componentItem.id">
                <span :title="componentItem.name">{{ componentItem.id }} {{ componentItem.name }}</span>
              </a-menu-item>
            </a-sub-menu>
          </a-menu>
        </a-tab-pane>
      </a-tabs>
    </a-layout-sider>
    <a-layout-content class="layout-content-wrapper">
      <div style="padding: 24px">
        <component :is="previewComponent" v-if="activeComponentId" />
      </div>
    </a-layout-content>
    <a-layout-sider
      :class="['layout-sider-wrapper', rightCollapsed ? 'collapsed' : '']"
      :trigger="null"
      :width="rightWidth"
      theme="light"
    >
      <span class="switch-button right" @click="rightCollapsed = !rightCollapsed">
        <component :is="rightCollapsedIconComponent" />
      </span>
      <div class="sider-right">
        <AppSetting></AppSetting>
      </div>
    </a-layout-sider>
  </a-layout>
</template>

<script setup lang="ts" name="LayoutMain">
import { ref, reactive, computed } from 'vue'
import { LeftOutlined, RightOutlined } from '@ant-design/icons-vue'
import AppSetting from '../../components/AppSetting/index.vue'

import componentsConfigData from '../../../assets/components.json'
import { default as PreviewComponents } from '../../previews'

const width = ref(320)
const rightWidth = ref(280)

// 右侧当前是否收起状态
const rightCollapsed = ref(false)
const componentsConfig = reactive(componentsConfigData)
const activeComponentCategory = ref(componentsConfigData[0].id)
const activeComponentIds = reactive({})
const rightCollapsedIconComponents = {
  left: LeftOutlined,
  right: RightOutlined
}
const menuStates = reactive({})

componentsConfig.forEach(item => {
  menuStates[item.id] = {
    selectedKeys: getFirstComponent(item),
    openKeys: getFistComponentGroup(item)
  }
})

const rightCollapsedIconComponent = computed(() => {
  return rightCollapsedIconComponents[rightCollapsed.value ? 'left' : 'right']
})

const filterSubComponents = computed(() => {
  return function (componentsGroups) {
    return componentsGroups.filter(componentsGroup => {
      return componentsGroup.hasOwnProperty('components')
    })
  }
})

const filterComponents = computed(() => {
  return function (componentsGroups) {
    return componentsGroups.filter(componentsGroup => {
      return !componentsGroup.hasOwnProperty('components')
    })
  }
})

const activeComponentId = computed(() => {
  return activeComponentIds[activeComponentCategory.value]
})

const previewComponent = computed(() => {
  return PreviewComponents[`${activeComponentId.value}Preview`]
})

function getFirstComponent(componentsCategory) {
  let findComponent

  const componentsGroup = componentsCategory.groups[0]
  if (!componentsGroup) {
    return []
  }

  if (!componentsGroup.hasOwnProperty('components')) {
    findComponent = componentsGroup
  } else {
    findComponent = componentsGroup.components[0]
  }

  if (!activeComponentIds.hasOwnProperty(componentsCategory.id)) {
    activeComponentIds[componentsCategory.id] = findComponent.id
  }

  return [`${findComponent.id}`]
}

function getFistComponentGroup(componentsCategory) {
  let findComponentGroup

  const componentsGroup = componentsCategory.groups[0]
  if (!componentsGroup) {
    return []
  }

  if (componentsGroup.hasOwnProperty('components')) {
    findComponentGroup = componentsGroup
  } else {
    return []
  }

  return [`${findComponentGroup.id}`]
}

function handleComponentPreview(id, { key }) {
  menuStates[id].selectedKeys = [key]
  activeComponentIds[activeComponentCategory.value] = key
}
</script>

<style lang="less" scoped>
.layout-sider-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  z-index: 1000;
  height: calc(100vh - 48px);
  :deep(.ant-layout-sider-children) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  &.collapsed {
    flex: 0 0 0px !important;
    max-width: 0px !important;
    min-width: 0px !important;
    width: 0px !important;
    .sider-right {
      overflow: hidden;
    }
  }
  .switch-button {
    position: absolute;
    height: 64px;
    top: calc(50% - 32px);
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    border: 1px solid var(--mapgis-color-border);
    background-color: var(--mapgis-color-bg-layout);
    cursor: pointer;
    &.right {
      left: calc(-1em - 2px);
      border-radius: 4px 0 0 4px;
      border-right-color: transparent;
    }
    &:hover {
      color: var(--mapgis-color-primary);
    }
  }

  :deep(.ant-tabs) {
    height: 100%;
    .ant-tabs-nav .ant-tabs-tab {
      padding: 16px 10px;
      text-align: center;
      margin: 0;
    }
    .ant-tabs-content-holder {
      border-left: 1px solid var(--mapgis-color-border-secondary);
      .ant-tabs-content-left {
        padding-left: 0;
        height: 100%;
        overflow-y: auto;
        .ant-tabs-tabpane {
          padding-left: 0;
        }
        .ant-menu-inline {
          border: none;
        }
      }
    }
  }

  :deep(.ant-menu-submenu-title) {
    padding-left: 16px !important;
  }

  :deep(.ant-menu-item) {
    padding-left: 32px !important;
  }
}
.layout-content-wrapper {
  overflow: initial;
  height: calc(100vh - 48px);
  border: 1px solid var(--mapgis-color-border-secondary);
  border-top: none;
  border-bottom: none;
  overflow-y: auto;
  background-color: var(--mapgis-color-bg-container);
}
</style>
