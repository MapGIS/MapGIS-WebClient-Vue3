<template>
  <a-space :class="[ns.b()]">
    <a-tooltip placement="top" v-for="(tab, index) in tabs" :key="index" :title="tab.title">
      <div :class="[ns.e('item'), activeKey === tab.key && ns.em('item', 'active')]" @click="handleTabClick(tab)">
        <mapgis-ui-icon-identity :icon="tab.icon" :width="15" :height="15" />
      </div>
    </a-tooltip>
  </a-space>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { tabPanelProps, tabPanelEmits } from './types'
import { useTabPanel } from './use-tab-panel'

defineOptions({
  name: 'MapgisUiTabPanel'
})

const props = defineProps(tabPanelProps)
const emit = defineEmits(tabPanelEmits)

const ns = useNamespace('ui-tab-panel')

const { activeKey, handleTabClick } = useTabPanel(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
