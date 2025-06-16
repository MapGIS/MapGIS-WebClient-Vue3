<template>
  <div v-if="!isEdit" :class="[ns.b()]">
    <a-form-item label="图层">
      <a-select
        v-model:value="currentSelectedLayerId"
        style="width: 100%"
        placeholder="请选择标绘图层"
        :field-names="{ label: 'title', value: 'id' }"
        :options="graphicsLayerList"
      >
        <template #dropdownRender="{ menuNode: menu }">
          <v-nodes :vnodes="menu" />
          <a-divider style="margin: 4px 0" />
          <a-flex>
            <a-input ref="newLayerNameInputRef" v-model:value="newLayerName" placeholder="请输入图层名称" />
            <a-button @click="addLayer" style="margin-left: 8px">
              <template #icon>
                <mapgis-ui-iconfont type="mapgis-plus" class="anticon" />
              </template>
              添加图层
            </a-button>
          </a-flex>
        </template>
        <template #option="{ id, title }">
          <a-flex v-if="editLayerId !== id" justify="space-between" align="center" :class="[ns.e('layer')]">
            <span :title="title" :class="[ns.em('layer', 'name')]">{{ title }}</span>
            <a-flex>
              <mapgis-ui-icon-identity
                title="编辑"
                :class="[ns.e('operation'), ns.em('operation', 'edit')]"
                icon="mapgis-bianji"
                :width="13"
                :height="13"
                @click.stop="editLayer(id)"
              >
              </mapgis-ui-icon-identity>
              <mapgis-ui-icon-identity
                title="编辑"
                :class="[ns.e('operation'), ns.em('operation', 'edit')]"
                :icon="iconHiddenState[id] ? 'mapgis-hide' : 'mapgis-show'"
                :width="14"
                :height="14"
                @click.stop="toggleLayerHidden(id)"
              >
              </mapgis-ui-icon-identity>
              <a-popconfirm
                placement="top"
                ok-text="确认"
                cancel-text="取消"
                @confirm="deleteLayer(id)"
                :overlayStyle="{ zIndex: 1070 }"
              >
                <template #title>
                  <p>您确认要删除当前图层吗？</p>
                </template>
                <mapgis-ui-icon-identity
                  title="删除"
                  :class="[ns.e('operation'), ns.em('operation', 'delete')]"
                  icon="mapgis-shanchu"
                  :width="13"
                  :height="13"
                  @click.stop
                >
                </mapgis-ui-icon-identity>
              </a-popconfirm>
            </a-flex>
          </a-flex>
          <a-flex v-else justify="space-between" align="center" :vertical="false" gap="small">
            <a-input v-model:value="editLayerName" placeholder="请输入图层名" @mousedown.stop @click.stop />
            <a-button size="small" type="primary" @click="handleEditLayerOk">确认</a-button>
            <a-button size="small" @click="handleEditLayerCancel">取消</a-button>
          </a-flex>
        </template>
      </a-select>
    </a-form-item>

    <!-- 绘制方式 -->
    <mapgis-ui-toolbar :style="{ margin: '8px 0' }">
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command
          v-for="(item, i) in drawItems"
          :key="i"
          :title="item.label"
          :icon="item.icon"
          :active="item.id === activeId"
          :disabled="!currentSelectedLayerId"
          @click="handleDrawClick(item)"
        />
      </mapgis-ui-toolbar-command-group>
      <mapgis-ui-toolbar-space></mapgis-ui-toolbar-space>
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command
          title="选择要素"
          :disabled="!currentSelectedLayerId"
          :icon="selectSvg"
          @click="handleSelectFeature"
        />
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <!-- 符号设置 -->
    <mapgis-basic-plotting-symbol
      :showSelectSymbol="showSelectSymbol"
      :sketchSymbol="currentSketchSymbol"
      :activeId="activeId"
      @open-edit="openEditPage"
      @toggle-show="toggleSelectSymbolShow"
      @select-symbol="handleSelectSymbol"
    />
    <!-- 标绘列表 -->
    <div v-show="!showSelectSymbol" :class="[ns.e('list')]">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="pagination"
        :split="false"
        :data-source="currentSelectedLayerFeatureList"
        :class="[currentSelectedLayerFeatureList.length === 0 && ns.e('empty')]"
      >
        <a-empty
          :image="emptyImage"
          v-if="currentSelectedLayerFeatureList.length === 0"
          :class="[ns.em('empty', 'image')]"
        >
          <template #description>
            <span>
              选择上方图层列表 <br />
              点击绘制图标后进行添加
            </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab title="要素列表">
            <template #handle>
              <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange"> 批量操作 </a-checkbox>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item key="item.id" :class="ns.e('item')">
            <mapgis-ui-icon-identity
              :class="[ns.em('feature', 'icon')]"
              :icon="getFeatureInfoMap(item).icon"
              :width="16"
              :height="16"
            ></mapgis-ui-icon-identity>
            <span :class="ns.em('item', 'name')">{{ getFeatureInfoMap(item).type }}</span>
            <mapgis-ui-icon-identity
              title="编辑"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-bianji"
              :width="13"
              :height="13"
              @click.stop="editFeature(item)"
            >
            </mapgis-ui-icon-identity>
            <mapgis-ui-icon-identity
              title="删除"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-shanchu"
              :width="13"
              :height="13"
              @click.stop="deleteFeature(item)"
            >
            </mapgis-ui-icon-identity>
            <a-checkbox
              :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
              :checked="isFeatureSelected(item)"
              @change="handleFeatureSelectChange(item, $event)"
            >
            </a-checkbox>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')" v-show="batchOperation">
        <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
        <a-popconfirm
          title="确定删除所选择的要素吗?"
          :disabled="!isSelectedFeatureValid"
          ok-text="确定"
          cancel-text="取消"
          @confirm="deleteManyFeature"
        >
          <a-button danger :disabled="!isSelectedFeatureValid">删除</a-button>
        </a-popconfirm>
        <a-dropdown>
          <template #overlay>
            <a-menu>
              <a-menu-item key="projected" :disabled="!isSelectedFeatureValid" @click="showFeatures">
                显示
              </a-menu-item>

              <a-menu-item key="nonprojected" :disabled="!isSelectedFeatureValid" @click="hiddenFeatures">
                隐藏
              </a-menu-item>
            </a-menu>
          </template>
          <a-button>
            更多
            <mapgis-ui-iconfont type="mapgis-down" />
          </a-button>
        </a-dropdown>
      </div>
    </div>
  </div>
  <mapgis-basic-plotting-edit
    v-else
    :feature="currentFeature"
    :sketchSymbol="currentSketchSymbol"
    @goBack="goBack"
    @symbolChange="handleSymbolChange"
    @changeFeatureName="changeFeatureName"
  />
</template>

<script setup lang="ts">
import { ref, defineComponent } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { basicPlottingProps, basicPlottingEmits } from './types'
import { useBasicPlotting } from './use-basic-plotting'
import MapgisBasicPlottingEdit from './basic-plotting-edit.vue'
import MapgisBasicPlottingSymbol from './basic-plotting-symbol.vue'

defineOptions({
  name: 'MapgisBasicPlotting'
})

const props = defineProps(basicPlottingProps)
const emit = defineEmits(basicPlottingEmits)

const ns = useNamespace('basic-plotting')

const newLayerNameInputRef = ref()

const VNodes = defineComponent({
  props: {
    vnodes: {
      type: Object,
      required: true
    }
  },
  render() {
    return this.vnodes
  }
})

const {
  selectSvg,
  graphicsLayerList,
  currentSelectedLayerId,
  newLayerName,
  editLayerId,
  editLayerName,
  activeId,
  drawItems,
  currentSelectedLayerFeatureList,
  batchOperation,
  allSelect,
  pagination,
  isEdit,
  showSelectSymbol,
  currentFeature,
  currentSketchSymbol,
  handleAllSelectChange,
  emptyImage,
  addLayer,
  editLayer,
  deleteLayer,
  handleEditLayerOk,
  handleEditLayerCancel,
  handleDrawClick,
  handleBatchOperationChange,
  handleFeatureSelectChange,
  hiddenFeatures,
  showFeatures,
  deleteFeature,
  editFeature,
  openEditPage,
  toggleSelectSymbolShow,
  goBack,
  changeFeatureName,
  handleSymbolChange,
  deleteManyFeature,
  getFeatureInfoMap,
  toggleLayerHidden,
  handleSelectSymbol,
  iconHiddenState,
  isFeatureSelected,
  isSelectedFeatureValid,
  handleSelectFeature
} = useBasicPlotting(props, emit, newLayerNameInputRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
