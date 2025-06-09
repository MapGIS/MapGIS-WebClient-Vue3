<template>
  <div :class="[ns.b()]">
    <div v-show="!showAttributeQueryPanel">
      <mapgis-ui-group-tab :title="attributeQueryLayerTitle">
        <template #handle>
          <a-button
            type="primary"
            size="small"
            :disabled="!attributeQueryActive"
            @click="handleShowAttributeQueryPanelChange"
            >编辑</a-button
          >
        </template>
      </mapgis-ui-group-tab>
      <a-space direction="vertical" style="width: 100%">
        <a-textarea
          v-model:value="attributeFilter"
          :auto-size="{ minRows: 4, maxRows: 4 }"
          placeholder="请输入查询条件"
          allow-clear
        />
        <a-button type="primary" block :disabled="!attributeQueryActive" @click="handleAttributeQueryClick"
          >查询</a-button
        >
      </a-space>
    </div>

    <a-flex v-if="showAttributeQueryPanel" vertical>
      <a-row :gutter="12">
        <a-col :span="12">
          <b>字段信息</b>
        </a-col>
        <a-col :span="12">
          <b>运算符</b>
        </a-col>
      </a-row>
      <a-row :gutter="12" :class="ns.e('row-content')">
        <a-col :span="12">
          <a-table
            size="small"
            :pagination="false"
            :columns="feildTableColumn"
            :data-source="fieldTableData"
            :scroll="{ y: 120 }"
            :rowKey="record => record.index"
            :customRow="
              record => {
                return {
                  onClick: event => handleClickFieldTabel(record)
                }
              }
            "
          >
          </a-table>
        </a-col>
        <a-col :span="12" style="display: flex">
          <a-flex gap="6" wrap="wrap" align="center">
            <a-button
              v-for="symbol in symbols"
              :class="ns.e('symbol-button')"
              type="primary"
              size="small"
              :key="symbol"
              @click="handleaddSqlStrClick(symbol)"
              >{{ symbol }}</a-button
            >
          </a-flex>
        </a-col>
      </a-row>
      <a-row :gutter="12" :class="[ns.e('row-content'), ns.em('row-content', 'align')]">
        <a-col :span="12">
          <a-flex gap="small" justify="space-between">
            <a-input-number size="small" v-model:value="fieldValueCount" :min="1" :max="100000" style="width: 100%" />
            <a-tooltip title="获取属性值">
              <a-button type="primary" size="small" @click="handleGetFieldValueClick">
                <template #icon>
                  <SyncOutlined />
                </template>
              </a-button>
            </a-tooltip>
          </a-flex>
        </a-col>
        <a-col :span="12">
          <a-row :gutter="8" type="flex" align="middle">
            <a-col>
              <b>输入查询条件</b>
            </a-col>
          </a-row>
        </a-col>
      </a-row>
      <a-row :gutter="12" :class="ns.e('row-content')">
        <a-col :span="12">
          <div class="scroll-table">
            <a-table
              size="small"
              :pagination="false"
              :columns="fieldValueTableColumn"
              :data-source="fieldValueTableData"
              :scroll="{ y: 150 }"
              :rowKey="record => record.index"
              :customRow="
                record => {
                  return {
                    onClick: event => handleClickFieldValueTable(record)
                  }
                }
              "
            >
            </a-table>
          </div>
        </a-col>
        <a-col :span="12" style="display: flex">
          <a-flex gap="small" vertical flex="1">
            <a-flex flex="1">
              <a-textarea v-model:value="attributeFilter" placeholder="请选择条件" />
            </a-flex>
            <a-flex gap="small" justify="end">
              <a-button type="primary" size="small" @click="handleShowAttributeQueryPanelChange"> 确定 </a-button>
              <a-button type="primary" danger size="small" @click="handleClearAttributeFilterClick"> 清除 </a-button>
            </a-flex>
          </a-flex>
        </a-col>
      </a-row>
    </a-flex>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeQueryProps, attributeQueryEmits } from './types'
import { useAttributeQuery } from './use-attribute-query'
import { SyncOutlined } from '@ant-design/icons-vue'

defineOptions({
  name: 'MapgisAttributeQuery'
})

const props = defineProps(attributeQueryProps)
const emit = defineEmits(attributeQueryEmits)

const ns = useNamespace('attribute-query')

const {
  showAttributeQueryPanel,
  attributeQueryLayerTitle,
  attributeQueryActive,
  attributeFilter,
  feildTableColumn,
  fieldTableData,
  symbols,
  fieldValueCount,
  fieldValueTableColumn,
  fieldValueTableData,
  handleShowAttributeQueryPanelChange,
  handleAttributeQueryClick,
  handleClickFieldTabel,
  handleaddSqlStrClick,
  handleGetFieldValueClick,
  handleClickFieldValueTable,
  handleClearAttributeFilterClick
} = useAttributeQuery(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
