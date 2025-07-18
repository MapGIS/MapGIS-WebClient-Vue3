<template>
  <div class="attribute-table-popup">
    <div class="attribute-table-popup__header">
      <b style="color: red">这是一个自定义弹窗</b>
      <mapgis-ui-iconfont type="mapgis-close" class="attribute-table-popup__header--close" @click="closePopup()" />
    </div>
    <a-table
      class="attribute-table-popup__content"
      size="small"
      bordered
      :pagination="false"
      :dataSource="attributes"
      :columns="columns"
    >
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  feature: {
    type: Object
  },
  nameWidth: {
    type: Number
  },
  valueWidth: {
    type: Number
  },
  closePopup: {
    type: Function
  }
})

// 表格列
const columns = [
  {
    title: '属性名',
    dataIndex: 'name',
    key: 'name',
    align: 'left',
    width: `${props.nameWidth}px`
  },
  {
    title: '属性值',
    dataIndex: 'value',
    key: 'value',
    align: 'left',
    width: `${props.valueWidth}px`
  }
]

const attributes = computed(() => {
  return Object.entries(props.feature.attributes).map(([key, value]) => ({
    name: key,
    value: value
  }))
})
</script>

<style scoped lang="less">
.attribute-table-popup {
  max-height: 200px;
  overflow: auto;
  padding: 8px;
  font-size: 14px;
  color: var(--mapgis-color-text);
  background: var(--mapgis-color-bg-container);
  border-radius: 4px;
  position: relative;
  &__header {
    width: 100%;
    &--close {
      position: absolute;
      top: 4px;
      right: 4px;
      font-size: 16px;
      z-index: 1;
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
  }
  &__content {
    :deep(.ant-table) {
      table {
        display: block;
      }
    }
  }
}
</style>
