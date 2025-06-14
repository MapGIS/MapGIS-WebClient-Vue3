<template>
  <div :class="ns.e('footer')">
    <a-flex justify="flex-end">
      <a-pagination
        size="small"
        v-model:current="pagination.current"
        v-model:pageSize="pagination.pageSize"
        :page-size-options="pagination.pageSizeOptions"
        :total="pagination.total"
        :show-total="showPaginationTotal"
        show-quick-jumper
        show-less-items
        @showSizeChange="handleOnPaginationShowSizeChange"
        @change="handleOnPaginationChange"
      />
    </a-flex>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableFooterProps, attributeTableFooterEmits } from '../types'
import { useAttributeTableFooter } from './use-attribute-table-footer'

defineOptions({
  name: 'AttributeTableFooter'
})

const props = defineProps(attributeTableFooterProps)
const emit = defineEmits(attributeTableFooterEmits)

const ns = useNamespace('attribute-table')

const { pagination, showPaginationTotal, handleOnPaginationShowSizeChange, handleOnPaginationChange } =
  useAttributeTableFooter(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
