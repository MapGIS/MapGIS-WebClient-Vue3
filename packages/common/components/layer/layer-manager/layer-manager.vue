<template>
  <div :class="[ns.b()]">
    <layer-manager-search v-show="_showTab(showEditTabType, EidtTabType.layerTree)" @search-changed="_searchChanged" />
    <layer-manager-tree
      v-show="_showTab(showEditTabType, EidtTabType.layerTree)"
      :layer-opertions="layerOpertions"
      :tree-data="treeData"
      :layer-tree-height="layerTreeHeight"
      @layer-index-changed="_layerIndexChanged"
      @layer-visible-changed="_layerVisibleChanged"
      @layer-opacity-changed="_layerOpacityChanged"
      @layer-title-changed="_layerTitleChanged"
    />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerManagerProps, layerManagerEmits } from './types'
import { useLayerManager } from './use-layer-manager'
import LayerManagerSearch from './layer-manager-search/layer-manager-search.vue'
import LayerManagerTree from './layer-manager-tree/layer-manager-tree.vue'

defineOptions({
  name: 'MapgisLayerManager'
})

const props = defineProps(layerManagerProps)
const emit = defineEmits(layerManagerEmits)

const ns = useNamespace('layer-manager')

const {
  treeData,
  layerOpertions,
  showEditTabType,
  EidtTabType,
  layerTreeHeight,
  _searchChanged,
  _layerIndexChanged,
  _layerVisibleChanged,
  _showTab,
  _layerOpacityChanged,
  _layerTitleChanged
} = useLayerManager(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
