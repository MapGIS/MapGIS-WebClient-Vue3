<template>
  <div :class="[ns.b()]">
    <a-select
      v-model:value="currentSelectedLayerId"
      style="width: 100%"
      placeholder="请选择标绘图层"
      :disabled="parametersVisible"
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
      <template #option="{ id, title, visible }">
        <a-flex
          v-if="editLayerId !== id"
          justify="space-between"
          align="center"
          :class="[ns.e('layer'), !visible && ns.em('layer', 'invisible')]"
        >
          <a-flex>
            <mapgis-ui-icon-identity
              title="显影"
              :class="[ns.e('operation'), ns.em('operation', 'visible')]"
              :icon="visible ? 'mapgis-show' : 'mapgis-hide'"
              :width="14"
              :height="14"
              @click.stop="showOrHideLayer(id)"
            >
            </mapgis-ui-icon-identity>
          </a-flex>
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
            <a-popconfirm
              placement="top"
              ok-text="确认"
              cancel-text="取消"
              @confirm="clearLayer(id)"
              :overlayStyle="{ zIndex: 1070 }"
            >
              <template #title>
                <p>您确认要清除当前图层的全部标绘吗？</p>
              </template>
              <mapgis-ui-icon-identity
                title="清除"
                :class="[ns.e('operation'), ns.em('operation', 'edit')]"
                icon="mapgis-clear"
                :width="15"
                :height="15"
                @click.stop
              >
              </mapgis-ui-icon-identity>
            </a-popconfirm>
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
    <!-- 绘制方式 -->
    <mapgis-ui-toolbar v-show="!parametersVisible" :class="[ns.e('toolbar')]" size="small">
      <mapgis-ui-toolbar-command-group :removeFirstCommandLeftMargin="false" :removeLastCommandRightMargin="false">
        <mapgis-ui-toolbar-command
          v-for="(item, i) in plottingItems"
          :key="i"
          :title="item.label"
          :icon="item.icon"
          :active="item.id === activeId"
          :disabled="!currentSelectedLayerId"
          size="small"
          @click="handlePlottingClick(item)"
        />
      </mapgis-ui-toolbar-command-group>
      <mapgis-ui-toolbar-space></mapgis-ui-toolbar-space>
      <mapgis-ui-toolbar-command-group :removeFirstCommandLeftMargin="false" :removeLastCommandRightMargin="false">
        <mapgis-ui-toolbar-command
          title="选择标绘"
          :disabled="!currentSelectedLayerId"
          :icon="selectSvg"
          size="small"
          @click="handleSelectGraphicClick"
        />
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <a-row v-if="activeId" align="middle" :class="[ns.e('renderer')]">
      <a-col span="8">符号样式</a-col>
      <a-col span="16" :class="[ns.em('renderer', 'content')]">
        <mapgis-symbol-style-renderer
          :symbol="activeSymbol"
          @change="handleDefaultSymbolChange"
        ></mapgis-symbol-style-renderer>
      </a-col>
    </a-row>
    <div v-show="!parametersVisible">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="pagination"
        :data-source="currentSelectedLayerGraphicList"
        :class="[currentSelectedLayerGraphicList.length === 0 && ns.e('empty')]"
      >
        <a-empty
          :image="emptyImage"
          v-if="currentSelectedLayerGraphicList.length === 0"
          :class="[ns.em('empty', 'image')]"
        >
          <template #description>
            <span>
              选择上方标绘图层 <br />
              点击绘制图标进行添加
            </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab title="标绘列表">
            <template #handle>
              <a-flex align="center">
                <mapgis-ui-icon-identity
                  :class="[ns.e('zoom')]"
                  title="缩放至该标绘图层"
                  icon="mapgis-map"
                  :width="16"
                  :height="16"
                  @click="handleLayerZoomToClick"
                >
                </mapgis-ui-icon-identity>
                <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange">
                  批量操作
                </a-checkbox>
              </a-flex>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item
            key="item.id"
            :class="[ns.e('item'), autoSelectGraphicId === item.id && ns.em('item', 'hover')]"
            @click="handleGraphicAutoSelectClick(item)"
          >
            <mapgis-ui-icon-identity
              :icon="graphicIcon(item)"
              :width="16"
              :height="16"
              :class="[item.visible && ns.em('item', 'visible')]"
              @click="handleGraphicIconClick(item)"
            >
            </mapgis-ui-icon-identity>
            <span :class="ns.em('item', 'name')">{{ item.name }}</span>
            <mapgis-ui-icon-identity
              title="配置"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-setting"
              :width="16"
              :height="16"
              @click.stop="handleGraphicSettingClick(item)"
            >
            </mapgis-ui-icon-identity>
            <a-popconfirm
              title="确定删除该标绘吗?"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleGraphicDeleteClick(item)"
            >
              <mapgis-ui-icon-identity
                title="删除"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-delete"
                :width="16"
                :height="16"
              >
              </mapgis-ui-icon-identity>
            </a-popconfirm>
            <a-checkbox
              :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
              :checked="isGraphicSelected(item)"
              @change="handleGraphicSelectChange(item, $event)"
            >
            </a-checkbox>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')" v-show="batchOperation">
        <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
        <a-popconfirm
          title="确定删除所选择的标绘吗?"
          :disabled="!isSelectedGraphicValid"
          ok-text="确定"
          cancel-text="取消"
          @confirm="handleBatchGraphicDeleteClick"
        >
          <a-button danger :disabled="!isSelectedGraphicValid">删除</a-button>
        </a-popconfirm>
        <a-dropdown>
          <template #overlay>
            <a-menu>
              <a-menu-item
                key="visible"
                :disabled="!isSelectedGraphicValid"
                @click="handleMoreOperationClick({ key: 'visible' })"
              >
                显示
              </a-menu-item>
              <a-menu-item
                key="invisible"
                :disabled="!isSelectedGraphicValid"
                @click="handleMoreOperationClick({ key: 'invisible' })"
              >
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
    <div v-if="parametersVisible">
      <mapgis-ui-group-tab
        title="标绘列表"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnGraphicList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="标绘名称">
          <a-input
            v-model:value="currentGraphicObject.attributes.featureName"
            placeholder="请输入标绘名称"
            @change="handleGraphicNameChange"
          />
        </a-form-item>
        <a-form-item label="标绘类型">
          <a-input :value="graphicTypeDesc(currentGraphicObject)" disabled />
        </a-form-item>
        <mapgis-symbol-style
          v-if="currentGraphicObject"
          :hasFormWrapper="false"
          :symbol="currentGraphicObject.symbol"
          @change="handleSymbolChange"
        >
        </mapgis-symbol-style>
      </mapgis-ui-setting-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { basicPlottingProps, basicPlottingEmits } from './types'
import { useBasicPlotting } from './use-basic-plotting'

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
  graphicsLayerList,
  currentSelectedLayerId,
  currentSelectedLayerGraphicList,
  newLayerName,
  editLayerId,
  editLayerName,
  activeId,
  plottingItems,
  batchOperation,
  currentGraphicObject,
  allSelect,
  autoSelectGraphicId,
  // 下面是计算属性
  parametersVisible,
  isSelectedGraphicValid,
  isGraphicSelected,
  graphicIcon,
  graphicTypeDesc,
  activeSymbol,
  // 下面是普通数据
  emptyImage,
  pagination,
  selectSvg,
  // 下面是方法
  getCurrentSelectedLayerId,
  getPlottingItemsSymbolStyle,
  clear,
  clearState,
  addLayer,
  showOrHideLayer,
  editLayer,
  clearLayer,
  deleteLayer,
  handleEditLayerOk,
  handleEditLayerCancel,
  handlePlottingClick,
  handleSelectGraphicClick,
  handleLayerZoomToClick,
  handleGraphicAutoSelectClick,
  handleGraphicIconClick,
  handleGraphicSettingClick,
  handleGraphicDeleteClick,
  handleGraphicSelectChange,
  handleBatchOperationChange,
  handleAllSelectChange,
  handleBatchGraphicDeleteClick,
  handleMoreOperationClick,
  handleReturnGraphicList,
  handleGraphicNameChange,
  handleSymbolChange,
  handleDefaultSymbolChange
} = useBasicPlotting(props, emit, newLayerNameInputRef)

defineExpose({
  getCurrentSelectedLayerId,
  getPlottingItemsSymbolStyle,
  clear,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
