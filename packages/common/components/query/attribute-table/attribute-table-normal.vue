<template>
  <div :class="[ns.b()]" ref="attributeContainerRef">
    <attribute-table-header
      :selectedRowNum="selectedRowNum"
      :columns="columns"
      :isFullscreen="isFullscreen"
      @clear-select="handleClearSelectClick"
      @refresh="handleRefreshAttributeTable"
      @reset-columns="handleResetColumns"
      @fullscreen-change="handleFullscreenChange"
    >
      <template #toolbar>
        <slot name="toolbar"></slot>
      </template>
    </attribute-table-header>
    <attribute-table-content
      ref="attributeTableContentRef"
      :loading="loading"
      :columns="columns"
      :attributeTableData="attributeTableData"
      :rowKey="rowKey"
      @select-rows-change="handleSelectedRowsChange"
      @row-click="handleRowOnClick"
      @row-dbclick="handleRowOnDbClick"
    />
    <attribute-table-footer :pagination="pagination" @page-change="handlePageChange" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableNormalProps, attributeTableNormalEmits } from './types'
import { useAttributeTableNormal } from './use-attribute-table-normal'
import AttributeTableHeader from './attribute-table-header/AttributeTableHeader.vue'
import AttributeTableContent from './attribute-table-content/AttributeTableContent.vue'
import AttributeTableFooter from './attribute-table-footer/AttributeTableFooter.vue'

defineOptions({
  name: 'AttributeTableNormal'
})

const props = defineProps(attributeTableNormalProps)
const emit = defineEmits(attributeTableNormalEmits)

const ns = useNamespace('attribute-table')

const attributeContainerRef = ref()

const attributeTableContentRef = ref()

const {
  selectedRowNum,
  loading,
  columns,
  isFullscreen,
  attributeTableData,
  rowKey,
  pagination,
  handleClearSelectClick,
  handleRefreshAttributeTable,
  handleResetColumns,
  handleFullscreenChange,
  handleSelectedRowsChange,
  handleRowOnClick,
  handleRowOnDbClick,
  handlePageChange
} = useAttributeTableNormal(props, emit, attributeContainerRef, attributeTableContentRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
