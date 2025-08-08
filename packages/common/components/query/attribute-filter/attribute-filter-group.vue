<template>
  <div :class="[ns.b()]">
    <a-row type="flex" align="middle">
      <a-col flex="1 1 0%">
        <a-radio-group v-model:value="groupItemOper">
          <a-radio value="AND"> 匹配所有 </a-radio>
          <a-radio value="OR"> 匹配任意 </a-radio>
        </a-radio-group>
      </a-col>
      <a-space>
        <mapgis-ui-icon-identity
          title="删除集合"
          :class="[ns.e('operation'), ns.em('operation', 'close')]"
          icon="mapgis-close"
          :width="16"
          :height="16"
          @click="handleFilterGroupRemove"
        />
        <mapgis-ui-icon-identity
          title="添加集合"
          :class="[ns.e('operation'), ns.em('operation', 'plus')]"
          icon="mapgis-plus"
          :width="16"
          :height="16"
          @click="handleFilterGroupItemAdd"
        />
        <!-- <mapgis-ui-iconfont type="mapgis-close" @click="handleFilterGroupRemove" />
        <mapgis-ui-iconfont type="mapgis-plus" @click="handleFilterGroupItemAdd" /> -->
      </a-space>
    </a-row>
    <a-space direction="vertical" style="width: 100%">
      <MapgisAttributeFilterItem
        v-for="(filterItem, index) in tempFilterItems"
        :key="filterItem.id"
        :filterItem="filterItem"
        :fieldData="fieldData"
        @change="handleQueryExpressionChange($event, index)"
        @remove="handleQueryExpressionRemove(index)"
      />
    </a-space>
  </div>
</template>
<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeFilterGroupProps, attributeFilterGroupEmits } from './types'
import { useAttributeFilterGroup } from './use-attribute-filter-group'
import MapgisAttributeFilterItem from './attribute-filter-item.vue'

const props = defineProps(attributeFilterGroupProps)
const emit = defineEmits(attributeFilterGroupEmits)

const ns = useNamespace('attribute-filter-group')

defineOptions({
  name: 'MapgisAttributeFilterGroup'
})

const {
  groupItemOper,
  tempFilterItems,
  fieldData,
  handleFilterGroupRemove,
  handleFilterGroupItemAdd,
  handleQueryExpressionChange,
  handleQueryExpressionRemove
} = useAttributeFilterGroup(props, emit)
</script>
<style lang="less" scoped>
@import './style/index.less';
</style>
