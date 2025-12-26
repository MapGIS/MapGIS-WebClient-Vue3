<template>
  <div :class="[ns.b()]">
    <div v-show="!isLayerOperationComponentValid">
      <a-input-search v-model:value="searchValue" :class="ns.e('search')" placeholder="搜索图层" allowClear />
      <a-tree
        :class="ns.e('tree')"
        :draggable="draggable"
        :selectable="false"
        :tree-data="layerTreeData"
        :height="layerTreeHeight"
        :expanded-keys="expandedKeys"
        :auto-expand-parent="autoExpandParent"
        @drop="handleLayerDrop"
        @expand="handleLayerExpand"
      >
        <!-- 自定义列表显示内容 -->
        <template #title="{ dataRef: layerTreeItem }">
          <div
            :class="[
              ns.e('tree-item'),
              layerTreeItem.isMultiChoosed && ns.em('tree-item', 'selected'),
              !layerTreeItem.visible && ns.em('tree-item', 'invisible')
            ]"
            @click="handleLayerClick(layerTreeItem, $event)"
          >
            <!-- 图层图标 -->
            <mapgis-ui-icon-identity
              :class="ns.em('tree-item', 'icon')"
              :icon="layerIcon(layerTreeItem)"
              :width="14"
              :height="14"
            >
            </mapgis-ui-icon-identity>
            <div :title="layerTreeItem.title" :class="ns.em('tree-item', 'title')">
              <span v-if="layerTreeItem.title.indexOf(searchValue) > -1">
                {{ layerTreeItem.title.substring(0, layerTreeItem.title.indexOf(searchValue)) }}
                <span :class="ns.em('tree-item', 'search')">{{ searchValue }}</span>
                {{ layerTreeItem.title.substring(layerTreeItem.title.indexOf(searchValue) + searchValue.length) }}
              </span>
              <span v-else>{{ layerTreeItem.title }}</span>
            </div>
            <div @click="handleLayerToolClick(layerTreeItem, $event)">
              <!-- 显隐图层图标 -->
              <mapgis-ui-iconfont
                :class="ns.em('tree-item', 'operation')"
                type="mapgis-kejian"
                v-if="layerTreeItem.visible"
                @click="handleLayerOperationClick({ layerOperationType: LayerOperationType.visible }, layerTreeItem)"
              />
              <mapgis-ui-iconfont
                :class="ns.em('tree-item', 'operation')"
                type="mapgis-eye-close"
                v-if="!layerTreeItem.visible"
                @click="handleLayerOperationClick({ layerOperationType: LayerOperationType.visible }, layerTreeItem)"
              />
              <!-- 更多操作菜单，将destroyPopupOnHide设置为true，才可以支持编辑按钮菜单刷新 -->
              <a-dropdown :trigger="['click']" :destroyPopupOnHide="true">
                <!-- 更多操作图标 -->
                <mapgis-ui-iconfont :class="ns.em('tree-item', 'operation')" type="mapgis-gengduo" @click.prevent />
                <template #overlay>
                  <a-menu>
                    <template v-for="operation in layerTreeItem.operationConfig" :key="operation.id">
                      <a-menu-divider v-if="operation.id === 'divider'"></a-menu-divider>
                      <a-menu-item
                        v-else
                        :class="[ns.e('menu-item')]"
                        :key="operation.id"
                        @click="handleLayerOperationClick({ layerOperationType: operation.id }, layerTreeItem)"
                      >
                        <mapgis-ui-icon-identity
                          :class="ns.em('menu-item', 'icon')"
                          :icon="operation.icon"
                          :width="14"
                          :height="14"
                        ></mapgis-ui-icon-identity>
                        <span :title="operation.tip" :class="ns.em('menu-item', 'title')"> {{ operation.label }} </span>
                      </a-menu-item>
                    </template>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
          <div v-show="layerTreeItem.showOpacity" :class="ns.em('tree-item', 'panel')">
            <mapgis-ui-input-number-panel
              v-model:value="layerTreeItem.opacity"
              size="medium"
              :range="[0, 1]"
              :rangeShow="false"
              :step="0.01"
              :slider="true"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              @change="handleLayerOpacityChange(layerTreeItem)"
            />
          </div>
          <div v-show="layerTreeItem.showTitle" :class="ns.em('tree-item', 'panel')">
            <a-input
              @change="handleLayerTitleChange(layerTreeItem)"
              v-model:value="layerTreeItem.title"
              @pressEnter="handleTitlePanelCloseClick(layerTreeData)"
            />
          </div>
          <slot name="layer-item" :item="layerTreeItem"></slot>
        </template>
      </a-tree>
    </div>
    <div v-if="isLayerOperationComponentValid">
      <mapgis-ui-group-tab
        title="图层管理"
        :hasLeftMargin="false"
        :class="ns.e('operation-panel')"
        @click="handleReturnLayerManager"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <component :is="layerOperationComponent" v-bind="layerOperationComponentProps"></component>
    </div>
    <teleport
      :to="attributeTableContainerElement"
      v-if="queryResult.inAttributeTable && attributeTableContainerElement"
    >
      <mapgis-ui-collapse-button
        :class="[attributeTableCollapsed && ns.em('attribute-table-container', 'hide-button')]"
        v-model:collapsed="attributeTableCollapsed"
        direction="top"
        ghost
      />
      <mapgis-attribute-table-composer
        :layerParams="attributeTableLayerParams"
        :queryOtherOptions="attributeTableQueryOtherOptions"
        :customMaxHeight="getAttributeTableMaxHeight"
        closable
        @close="destroyAttributeTable"
      >
      </mapgis-attribute-table-composer>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerManagerProps, layerManagerEmits, LayerOperationType } from './types'
import { useLayerManager } from './use-layer-manager'

defineOptions({
  name: 'MapgisLayerManager'
})

const props = defineProps(layerManagerProps)
const emit = defineEmits(layerManagerEmits)

const ns = useNamespace('layer-manager')

const {
  searchValue,
  expandedKeys,
  autoExpandParent,
  layerTreeData,
  layerTreeHeight,
  draggable,
  layerOperationComponent,
  layerOperationComponentProps,
  attributeTableLayerParams,
  attributeTableQueryOtherOptions,
  attributeTableCollapsed,
  queryResult,
  attributeTableContainerElement,
  // 下面是计算属性
  isLayerOperationComponentValid,
  layerIcon,
  // 下面是方法
  handleLayerExpand,
  handleLayerDrop,
  handleLayerClick,
  handleLayerToolClick,
  handleLayerOpacityChange,
  handleLayerTitleChange,
  handleLayerOperationClick,
  handleTitlePanelCloseClick,
  handleReturnLayerManager,
  getAttributeTableMaxHeight,
  destroyAttributeTable
} = useLayerManager(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/attribute-table.less';
</style>
