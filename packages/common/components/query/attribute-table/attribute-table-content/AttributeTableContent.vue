<template>
  <div :class="ns.e('content')">
    <a-table
      ref="attributeTableRef"
      size="small"
      :loading="props.loading"
      :columns="attributeTableColumns"
      :data-source="attributeTableData"
      :pagination="false"
      :row-key="row => row[rowKey]"
      :scroll="{
        x: scrollX,
        y: 300
      }"
      :rowSelection="{
        selectedRowKeys: selectedRowKeys,
        onChange: handleOnSelectChange,
        type: 'checkbox',
        fixed: true,
        columnWidth: '50px'
      }"
      :customRow="
        record => {
          return {
            onClick: _event => handleRowOnClick(record),
            onDblclick: _event => handleRowOnDbClick(record)
          }
        }
      "
    >
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableContentProps, attributeTableContentEmits } from '../types'
import { useAttributeTableContent } from './use-attribute-table-content'

defineOptions({
  name: 'AttributeTableContent'
})

const props = defineProps(attributeTableContentProps)
const emit = defineEmits(attributeTableContentEmits)

const ns = useNamespace('attribute-table')

const attributeTableRef = ref()

const {
  attributeTableColumns,
  attributeTableData,
  rowKey,
  selectedRowKeys,
  scrollX,
  handleOnSelectChange,
  handleRowOnClick,
  handleRowOnDbClick,
  clearSelectRowKeys
} = useAttributeTableContent(props, emit)

defineExpose({
  clearSelectRowKeys
})
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
