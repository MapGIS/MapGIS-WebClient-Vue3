<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="查询图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="查询图层" v-else>
        <div
          v-if="attributeFilterLayerTitlePair"
          :title="attributeFilterLayerTitlePair.tip"
          :class="ns.e('layer-name')"
        >
          {{ attributeFilterLayerTitlePair.title }}
        </div>
      </a-form-item>
      <mapgis-ui-group-tab title="查询条件"></mapgis-ui-group-tab>
      <a-space direction="vertical" :class="ns.e('filter-content')">
        <a-button type="link" size="small" @click="handleFilterItemAdd">
          <template #icon>
            <PlusOutlined />
          </template>
          添加表达式
        </a-button>
        <a-radio-group v-if="filterItems.length > 1" v-model:value="itemsOper">
          <a-radio value="AND"> 匹配所有 </a-radio>
          <a-radio value="OR"> 匹配任意 </a-radio>
        </a-radio-group>
        <a-space direction="vertical" style="width: 100%">
          <MapgisAttributeFilterItem
            v-for="(filterItem, index) in filterItems"
            :key="filterItem.id"
            :filterItem="filterItem"
            :fieldData="fieldData"
            @change="handleQueryExpressionChange($event, index)"
            @remove="handleQueryExpressionRemove(index)"
          />
        </a-space>
        <a-flex>
          <a-button type="link" size="small" @click="handleFilterGroupAdd">
            <template #icon>
              <PlusOutlined />
            </template>
            添加集合
          </a-button>
          <a-select v-if="filterGroups.length > 1" v-model:value="groupOper" size="small">
            <a-select-option value="AND">表达式匹配所有</a-select-option>
            <a-select-option value="OR">表达式匹配任意</a-select-option>
          </a-select>
        </a-flex>
        <a-space direction="vertical" style="width: 100%">
          <MapgisAttributeFilterGroup
            v-for="(group, index) in filterGroups"
            :key="group.id"
            :fieldData="fieldData"
            :groupItemOper="group.groupItemOper"
            :filterGroup="group.filterItems"
            @update:groupItemOper="handleGroupItemOperChange($event, index)"
            @update:filterGroup="handleFilterGroupChange"
            @removeGroup="handleRemoveGroup(index)"
            @addGroupItem="handleAddGroupItem(index)"
            @removeGroupItem="handleRemoveGroupItem($event, index)"
          />
        </a-space>
      </a-space>
      <mapgis-ui-group-tab title="SQL表达式"></mapgis-ui-group-tab>
      <a-textarea v-model:value="conditions" :auto-size="{ minRows: 2, maxRows: 5 }" />
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="handleAttributeQueryClick">应用</a-button>
      <a-button @click="handleClearAttributeFilterClick">重置</a-button>
    </mapgis-ui-setting-footer>
    <teleport
      :to="attributeTableContainerElement"
      v-if="queryResult.inAttributeTable && attributeTableContainerElement"
    >
      <mapgis-attribute-table-composer
        :layerParams="layerParams"
        :queryOtherOptions="queryOtherOptions"
        :queryShowStyle="queryShowStyle"
        :customMaxHeight="getAttributeTableMaxHeight"
        closable
        @close="destroyAttributeTable"
      >
      </mapgis-attribute-table-composer>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeFilterProps, attributeFilterEmits } from './types'
import { useAttributeFilter } from './use-attribute-filter'
import { PlusOutlined } from '@ant-design/icons-vue'
import MapgisAttributeFilterItem from './attribute-filter-item.vue'
import MapgisAttributeFilterGroup from './attribute-filter-group.vue'

defineOptions({
  name: 'MapgisAttributeFilter'
})

const props = defineProps(attributeFilterProps)
const emit = defineEmits(attributeFilterEmits)

const ns = useNamespace('attribute-filter')

const layerSelectRef = ref()

const {
  showLayerSelect,
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  attributeFilterLayerTitlePair,
  itemsOper,
  filterItems,
  groupOper,
  filterGroups,
  fieldData,
  conditions,
  attributeTableContainerElement,
  queryResult,
  layerParams,
  queryOtherOptions,
  handleLayerSelectChange,
  handleFilterItemAdd,
  handleQueryExpressionChange,
  handleQueryExpressionRemove,
  handleFilterGroupAdd,
  handleGroupItemOperChange,
  handleRemoveGroup,
  handleAddGroupItem,
  handleFilterGroupChange,
  handleRemoveGroupItem,
  handleAttributeQueryClick,
  handleClearAttributeFilterClick,
  getAttributeTableMaxHeight,
  destroyAttributeTable,
  clear
} = useAttributeFilter(props, emit, layerSelectRef)

defineExpose({
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
