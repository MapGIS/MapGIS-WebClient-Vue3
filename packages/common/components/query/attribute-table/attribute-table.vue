<template>
  <div :class="[ns.b()]" ref="attributeTableContainerRef">
    <mapgis-ui-toolbar :class="[ns.e('header')]" :bordered="false" size="small">
      <span>{{ selectedDescription }}</span>
      <a-switch
        checked-children="范围过滤"
        un-checked-children="范围过滤"
        v-model:checked="filterWithMap"
        size="small"
        :class="[ns.em('header', 'operation')]"
      />
      <a-switch
        checked-children="高亮已选择"
        un-checked-children="高亮已选择"
        v-model:checked="hightlightSelection"
        size="small"
        :class="[ns.em('header', 'operation')]"
      />
      <mapgis-ui-toolbar-command title="缩放至已选择" icon="mapgis-map" @click="handleZoomTo">
      </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-command title="清除选择" icon="mapgis-close-circle" @click="handleClearSelection">
      </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-space />
      <mapgis-ui-toolbar-command-group>
        <slot name="toolbar"></slot>
        <mapgis-ui-toolbar-command title="刷新" icon="mapgis-redo" @click="handleRefreshClick" />
        <a-popover
          v-if="tableColumns.length"
          placement="bottomRight"
          trigger="click"
          :getPopupContainer="() => attributeTableContainerRef"
        >
          <template #title>
            <div :class="ns.em('columns', 'title')">
              <a-checkbox
                :indeterminate="columnSelectIndeterminate"
                :checked="isColumnAllSelected"
                @change="handleColumnAllSelectChange"
              >
                列展示
              </a-checkbox>
              <a-button size="small" type="link" @click="handleResetColumns"> 重置 </a-button>
            </div>
          </template>
          <template #content>
            <div :class="ns.em('columns', 'content')">
              <a-row v-for="column in tableColumns" :key="column.dataIndex">
                <a-checkbox v-model:checked="column.visible">
                  {{ column.title }}
                </a-checkbox>
              </a-row>
            </div>
          </template>
          <mapgis-ui-toolbar-command title="列配置" icon="mapgis-setting" />
        </a-popover>
        <mapgis-ui-toolbar-command
          :title="isFullscreen ? '取消全屏' : '全屏'"
          :icon="isFullscreen ? 'mapgis-collapse' : 'mapgis-expand'"
          @click="handleToggleScreen"
        >
        </mapgis-ui-toolbar-command>
        <mapgis-ui-toolbar-command v-if="closable" title="关闭" icon="mapgis-close" @click="handleClose">
        </mapgis-ui-toolbar-command>
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <a-table
      ref="attributeTableRef"
      :class="[ns.e('table')]"
      bordered
      size="small"
      :loading="loading"
      :columns="visibleColumns"
      :dataSource="attributeTableData"
      :pagination="false"
      :showSorterTooltip="false"
      :rowKey="row => row.attributes[rowKey]"
      :scroll="{
        x: useScrollX ? '100%' : false,
        y: scrollY
      }"
      :rowSelection="{
        selectedRowKeys: selectedRowKeys,
        onChange: handleSelectChange,
        type: 'checkbox',
        fixed: true,
        columnWidth: '50px'
      }"
      :customRow="
        record => {
          return {
            onClick: _event => handleRowClick(record),
            onDblclick: _event => handleRowDbClick(record)
          }
        }
      "
    >
    </a-table>
    <a-pagination
      :class="[ns.e('pagination')]"
      size="small"
      v-model:current="pagination.current"
      v-model:pageSize="pagination.pageSize"
      :pageSizeOptions="pagination.pageSizeOptions"
      :total="pagination.total"
      :showTotal="showPaginationTotal"
      showSizeChanger
      showQuickJumper
      showLessItems
      @showSizeChange="handlePaginationShowSizeChange"
      @change="handlePaginationChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableProps, attributeTableEmits } from './types'
import { useAttributeTable } from './use-attribute-table'

defineOptions({
  name: 'MapgisAttributeTable'
})

const props = defineProps(attributeTableProps)
const emit = defineEmits(attributeTableEmits)

const ns = useNamespace('attribute-table')

const attributeTableRef = ref()
const attributeTableContainerRef = ref()

const {
  loading,
  tableColumns,
  attributeTableData,
  pagination,
  useScrollX,
  scrollY,
  filterWithMap,
  hightlightSelection,
  isFullscreen,
  // 下面是计算属性
  rowKey,
  visibleColumns,
  selectedRowKeys,
  columnSelectIndeterminate,
  isColumnAllSelected,
  selectedDescription,
  // 下面是方法
  showPaginationTotal,
  handlePaginationShowSizeChange,
  handlePaginationChange,
  handleSelectChange,
  handleRowClick,
  handleRowDbClick,
  handleRefreshClick,
  handleColumnAllSelectChange,
  handleResetColumns,
  handleZoomTo,
  handleClearSelection,
  handleToggleScreen,
  handleClose
} = useAttributeTable(props, emit, attributeTableContainerRef, attributeTableRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
