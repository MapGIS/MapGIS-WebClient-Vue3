<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <div v-show="!showAttributeFilterBuilder">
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
            v-if="attributeQueryLayerTitlePair"
            :title="attributeQueryLayerTitlePair.tip"
            :class="ns.e('layer-name')"
          >
            {{ attributeQueryLayerTitlePair.title }}
          </div>
        </a-form-item>
        <a-form-item
          label="过滤方式"
          v-if="showAttributeSearchType"
          tooltip="两种查询方式不能同时生效，只生效当前选择的过滤的方式"
        >
          <a-select v-model:value="searchType">
            <a-select-option value="condition">属性条件</a-select-option>
            <a-select-option value="featureId">要素ID</a-select-option>
          </a-select>
        </a-form-item>
        <template v-if="isConditionSearch">
          <mapgis-ui-group-tab title="查询条件" :isTitleBold="false">
            <template #handle>
              <mapgis-ui-iconfont
                type="mapgis-bianji"
                :class="[ns.e('filter-edit'), !attributeQueryEnabled && ns.em('filter-edit', 'disabled')]"
                @click="attributeQueryEnabled && handleShowAttributeFilterBuilderChange()"
              ></mapgis-ui-iconfont>
            </template>
          </mapgis-ui-group-tab>
          <a-textarea
            v-model:value="attributeFilter"
            :auto-size="{ minRows: 4, maxRows: 4 }"
            placeholder="请输入查询条件"
            allow-clear
          />
        </template>
        <a-form-item v-if="isFeatureIdSearch" label="要素ID" tooltip="根据要素唯一ID快速查询">
          <a-select
            v-model:value="featureIds"
            placeholder="请输入或选择查询值"
            mode="multiple"
            allowClear
            :disabled="!valueOptions.length"
            :class="ns.e('options')"
          >
            <a-select-option v-for="value in valueOptions" :key="value" :title="value">
              {{ value }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <mapgis-ui-setting-footer :divider="false">
          <a-button type="primary" block :disabled="!attributeQueryEnabled" @click="handleAttributeQueryClick">
            查询
          </a-button>
        </mapgis-ui-setting-footer>
      </div>
    </mapgis-ui-setting-form>

    <a-flex v-if="showAttributeFilterBuilder" vertical :class="ns.e('filter-builder')">
      <a-row :gutter="6">
        <a-col :span="14">
          <b>字段信息</b>
        </a-col>
        <a-col :span="10">
          <a-flex gap="small" justify="space-between">
            <a-input-number size="small" v-model:value="fieldValueCount" :min="1" :max="100000" style="width: 100%" />
            <a-tooltip title="获取属性值">
              <a-button type="primary" size="small" @click="handleGetFieldValueClick">
                <template #icon>
                  <mapgis-ui-iconfont type="mapgis-sync"></mapgis-ui-iconfont>
                </template>
              </a-button>
            </a-tooltip>
          </a-flex>
        </a-col>
      </a-row>
      <a-row :gutter="6" :class="ns.e('row-content')">
        <a-col :span="14">
          <a-table
            size="small"
            :pagination="false"
            :columns="feildTableColumn"
            :data-source="fieldTableData"
            :scroll="{ y: 120 }"
            :rowKey="record => record.name"
            :customRow="
              record => {
                return {
                  onClick: _event => handleClickFieldTable(record)
                }
              }
            "
          >
            <template #bodyCell="{ text, record, column }">
              <template v-if="column.dataIndex === 'name'">
                <span :title="record.alias || text">{{ text }}</span>
              </template>
            </template>
          </a-table>
        </a-col>
        <a-col :span="10">
          <a-table
            size="small"
            :pagination="false"
            :columns="fieldValueTableColumn"
            :data-source="fieldValueTableData"
            :scroll="{ y: 120 }"
            :rowKey="record => record.index"
            :customRow="
              record => {
                return {
                  onClick: _event => handleClickFieldValueTable(record)
                }
              }
            "
          >
          </a-table>
        </a-col>
      </a-row>
      <a-row :gutter="6" :class="ns.e('row-content')">
        <a-col :span="24">
          <b>运算符</b>
        </a-col>
      </a-row>
      <a-row :class="ns.e('row-content')">
        <a-col :span="24">
          <a-flex wrap="wrap" align="center">
            <div v-for="symbol in symbols" :key="symbol" :class="ns.e('symbol-container')">
              <a-button
                type="primary"
                :class="ns.e('symbol-button')"
                size="small"
                @click="handleAddSqlStrClick(symbol)"
              >
                {{ symbol }}
              </a-button>
            </div>
          </a-flex>
        </a-col>
      </a-row>
      <a-row :gutter="6" :class="ns.e('row-content')">
        <a-col :span="24">
          <b>查询条件</b>
        </a-col>
      </a-row>
      <a-row :gutter="6" :class="ns.e('row-content')">
        <a-col :span="24">
          <a-flex gap="small" vertical flex="1">
            <a-flex flex="1">
              <a-textarea
                v-model:value="attributeFilter"
                placeholder="请选择条件"
                :auto-size="{ minRows: 3, maxRows: 3 }"
              />
            </a-flex>
            <a-flex gap="small" justify="end">
              <a-button type="primary" @click="handleShowAttributeFilterBuilderChange"> 确定 </a-button>
              <a-button type="primary" danger @click="handleClearAttributeFilterClick"> 清除 </a-button>
            </a-flex>
          </a-flex>
        </a-col>
      </a-row>
    </a-flex>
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
import { attributeQueryProps, attributeQueryEmits } from './types'
import { useAttributeQuery } from './use-attribute-query'

defineOptions({
  name: 'MapgisAttributeQuery'
})

const props = defineProps(attributeQueryProps)
const emit = defineEmits(attributeQueryEmits)

const ns = useNamespace('attribute-query')

const layerSelectRef = ref()

const {
  selectedLayerId,
  searchType,
  featureIds,
  valueOptions,
  attributeFilter,
  fieldTableData,
  fieldValueCount,
  fieldValueTableData,
  showAttributeFilterBuilder,
  layerTypes,
  sublayerTypes,
  layerParams,
  queryOtherOptions,
  queryResult,
  attributeTableContainerElement,
  attributeTableCollapsed,
  // 下面是普通数据
  feildTableColumn,
  fieldValueTableColumn,
  symbols,
  // 下面是计算属性
  attributeQueryLayerTitlePair,
  attributeQueryEnabled,
  showLayerSelect,
  isConditionSearch,
  isFeatureIdSearch,
  // 下面是方法
  clearState,
  handleLayerSelectChange,
  handleShowAttributeFilterBuilderChange,
  handleAttributeQueryClick,
  handleClickFieldTable,
  handleAddSqlStrClick,
  handleGetFieldValueClick,
  handleClickFieldValueTable,
  handleClearAttributeFilterClick,
  getAttributeTableMaxHeight,
  destroyAttributeTable
} = useAttributeQuery(props, emit, layerSelectRef)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/attribute-table.less';
</style>
