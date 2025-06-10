<template>
  <div :class="ns.e('tree_panel')">
    <a-tree
      :class="ns.e('draggable-tree')"
      draggable
      block-node
      show-icon
      :selectable="false"
      :tree-data="treeData"
      :height="layerTreeHeight"
      @drop="_onLayerNodeDrop"
    >
      <!-- 自定义列表显示内容 -->
      <template #title="{ dataRef }">
        <div
          style="border-radius: 5px; width: inherit; height: 24px; margin-left: -4px"
          :style="{ 'background-color': dataRef.isMultiChoosed ? 'rgb(36, 113, 185)' : null }"
        >
          <!-- 图层图标 -->
          <mapgis-ui-iconfont type="mapgis-layer" @click="_onClickLayer(dataRef)" />
          <!-- 右键菜单，将destroyPopupOnHide设置为true，才可以支持右键菜单刷新 -->
          <a-dropdown :trigger="['contextmenu']" :destroyPopupOnHide="true" @openChange="_onClickLayer(dataRef)">
            <span :title="dataRef.title" :class="ns.e('tree-title')" @click="_onClickLayer(dataRef)">{{
              dataRef.title
            }}</span>
            <template #overlay>
              <layer-manager-tree-menu
                @show-title-panel="_showTitlePanel"
                @show-opacity-panel="_showOpacityPanel"
                @layer-visible-changed="_layerVisibleChanged"
                :menu-config="dataRef.menuConfig"
                :layer-tree-item="dataRef"
              />
            </template>
          </a-dropdown>
          <div style="display: inline-block; width: 30px; float: right">
            <!-- 显隐图层图标 -->
            <mapgis-ui-iconfont type="mapgis-kejian" v-if="dataRef.visible" @click="_layerVisibleChanged(dataRef)" />
            <mapgis-ui-iconfont
              type="mapgis-eye-close"
              v-if="!dataRef.visible"
              @click="_layerVisibleChanged(dataRef)"
            />
            <!-- 编辑按钮菜单，将destroyPopupOnHide设置为true，才可以支持编辑按钮菜单刷新 -->
            <a-dropdown :trigger="['click']" :destroyPopupOnHide="true">
              <!-- 编辑按钮图标 -->
              <mapgis-ui-iconfont type="mapgis-gengduo" />
              <template #overlay>
                <layer-manager-tree-menu
                  @show-title-panel="_showTitlePanel"
                  @show-opacity-panel="_showOpacityPanel"
                  @layer-visible-changed="_layerVisibleChanged"
                  :menu-config="dataRef.menuConfig"
                  :layer-tree-item="dataRef"
                />
              </template>
            </a-dropdown>
          </div>
        </div>
        <div v-show="dataRef.showOpacity" :class="ns.e('layer_tree_opacity')">
          <a-row>
            <a-col :span="13">
              <a-slider
                @change="_changeLayerOpacity(dataRef)"
                v-model:value="dataRef.opacity"
                :min="1"
                :max="100"
                :step="1"
              />
            </a-col>
            <a-col :span="1"> </a-col>
            <a-col :span="10">
              <a-input-number @change="_changeLayerOpacity(dataRef)" v-model:value="dataRef.opacity" addon-after="%" />
            </a-col>
          </a-row>
        </div>
        <div v-show="dataRef.showTitle" :class="ns.e('layer_tree_opacity')">
          <a-row>
            <a-col :span="24">
              <a-input @change="_changeLayerTitle(dataRef)" v-model:value="dataRef.title" />
            </a-col>
          </a-row>
        </div>
      </template>
    </a-tree>
  </div>
</template>

<script setup lang="ts">
import { MapgisUIIconfont } from '@mapgis/client-vue-ui-components'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerManagerTreeProps, layerManagerTreeEmits } from '../types'
import { useLayerManagerTree } from './use-layer-manager-tree'
import LayerManagerTreeMenu from './layer-manager-tree-menu.vue'

defineOptions({
  name: 'MapgisLayerManagerTree'
})

const props = defineProps(layerManagerTreeProps)
const emit = defineEmits(layerManagerTreeEmits)

const ns = useNamespace('layer-manager')

const {
  treeData,
  layerOpertions,
  layerTreeHeight,
  _onLayerNodeDrop,
  _onClickLayer,
  _layerVisibleChanged,
  _changeLayerOpacity,
  _changeLayerTitle,
  _showTitlePanel,
  _showOpacityPanel
} = useLayerManagerTree(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
