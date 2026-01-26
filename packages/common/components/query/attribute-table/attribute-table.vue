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
        @change="handleFilterWithMapChange"
      />
      <a-switch
        v-if="hightlightable"
        checked-children="高亮已选择"
        un-checked-children="高亮已选择"
        v-model:checked="hightlightSelection"
        size="small"
        :class="[ns.em('header', 'operation')]"
        @change="handleHightlightSelectionChange"
      />
      <mapgis-ui-toolbar-command title="缩放至已选择" icon="mapgis-map" size="small" @click="handleZoomTo">
      </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-command title="清除选择" icon="mapgis-close-circle" size="small" @click="handleClearSelection">
      </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-space />
      <mapgis-ui-toolbar-command-group>
        <slot name="toolbar" :layer="layerParams?.layer" :filterAttributes="filterAttributes"></slot>
        <mapgis-ui-toolbar-command
          v-if="enableStatistics"
          title="属性统计"
          icon="mapgis-barchart"
          size="small"
          @click="statisticsVisible = true"
        >
        </mapgis-ui-toolbar-command>
        <mapgis-ui-toolbar-command
          v-if="enableFilter"
          title="属性过滤"
          icon="mapgis-filter"
          size="small"
          @click="filterVisible = true"
        >
        </mapgis-ui-toolbar-command>
        <mapgis-ui-toolbar-space />
        <a-dropdown :getPopupContainer="() => attributeTableContainerRef">
          <mapgis-ui-toolbar-command
            title=""
            :icon="queryShowStyle.showMode === 'markerHighlight' ? 'mapgis-map-pin' : 'mapgis-area'"
            size="small"
          />
          <template #overlay>
            <a-menu v-model:selectedKeys="selectedShowMode" @click="handleShowModeClick">
              <a-menu-item key="markerHighlight"> 标注高亮模式 </a-menu-item>
              <a-menu-item key="featureHighlight"> 要素高亮模式 </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
        <a-dropdown :getPopupContainer="() => attributeTableContainerRef">
          <mapgis-ui-toolbar-command title="" icon="mapgis-download" size="small" />
          <template #overlay>
            <a-menu @click="handleExportMenuClick">
              <a-menu-item key="json"> 导出json文件 </a-menu-item>
              <a-menu-item key="csv"> 导出csv文件 </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
        <mapgis-ui-toolbar-command title="刷新" icon="mapgis-redo" size="small" @click="handleRefreshClick" />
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
          <mapgis-ui-toolbar-command title="列配置" size="small" icon="mapgis-setting" />
        </a-popover>
        <mapgis-ui-toolbar-command
          :title="isFullscreen ? '取消全屏' : '全屏'"
          :icon="isFullscreen ? 'mapgis-collapse' : 'mapgis-expand'"
          size="small"
          @click="handleToggleScreen"
        >
        </mapgis-ui-toolbar-command>
        <mapgis-ui-toolbar-command v-if="closable" title="关闭" icon="mapgis-close" size="small" @click="handleClose">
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
      :rowKey="row => row.id"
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
    <a-modal
      :open="filterVisible"
      title="属性过滤"
      :width="360"
      :mask="false"
      :footer="null"
      @cancel="filterVisible = false"
    >
      <mapgis-attribute-filter
        showAttributeSearchType
        :filterExpression="filterExpression"
        :featureIds="featureIds"
        :layerQueryOptions="layerQueryOptions"
        :layer="layerParams.layer"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
      </mapgis-attribute-filter>
    </a-modal>
    <a-modal
      :open="statisticsVisible"
      title="属性统计"
      :width="480"
      :mask="false"
      :footer="null"
      @cancel="statisticsVisible = false"
    >
      <mapgis-attribute-statistics :layer="layerParams.layer"> </mapgis-attribute-statistics>
    </a-modal>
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
  queryShowStyle,
  selectedShowMode,
  filterVisible,
  filterExpression,
  featureIds,
  layerQueryOptions,
  statisticsVisible,
  // 下面是计算属性
  hightlightable,
  visibleColumns,
  selectedRowKeys,
  columnSelectIndeterminate,
  isColumnAllSelected,
  selectedDescription,
  // 下面是方法
  filterAttributes,
  showPaginationTotal,
  handlePaginationShowSizeChange,
  handlePaginationChange,
  handleSelectChange,
  handleRowClick,
  handleRowDbClick,
  handleShowModeClick,
  handleExportMenuClick,
  handleRefreshClick,
  handleColumnAllSelectChange,
  handleResetColumns,
  handleFilterWithMapChange,
  handleHightlightSelectionChange,
  handleZoomTo,
  handleClearSelection,
  handleToggleScreen,
  handleClose,
  handleFilterSubmit,
  handleFilterReset
} = useAttributeTable(props, emit, attributeTableContainerRef, attributeTableRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
