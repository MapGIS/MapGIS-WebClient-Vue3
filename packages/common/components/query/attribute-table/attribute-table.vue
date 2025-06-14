<template>
  <div :class="ns.e('wrapper')">
    <a-tabs
      v-if="layerParams"
      v-model:activeKey="activeTabKey"
      type="editable-card"
      hide-add
      size="small"
      :tabBarGutter="0"
      :destroyInactiveTabPane="true"
    >
      <a-tab-pane v-for="layerParam in layerParams" :key="layerParam.layer.id" :tab="layerParam.layer.title">
        <attribute-table-list
          v-if="layerParam.sublayers && layerParam.sublayers.length"
          :layerParams="layerParam"
          :queryOtherOptions="queryOtherOptions"
        />
        <attribute-table-normal v-else :layerParams="layerParam" :queryOtherOptions="queryOtherOptions">
          <template #toolbar>
            <mapgis-ui-toolbar-command title="功能1" icon="mapgis-qiuti"> </mapgis-ui-toolbar-command>
            <mapgis-ui-toolbar-command title="功能2" icon="mapgis-silengzhui"> </mapgis-ui-toolbar-command>
          </template>
        </attribute-table-normal>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableProps, attributeTableEmits } from './types'
import { useAttributeTable } from './use-attribute-table'
import AttributeTableNormal from './attribute-table-normal.vue'
import AttributeTableList from './attribute-table-list.vue'

defineOptions({
  name: 'MapgisAttributeTable'
})

const props = defineProps(attributeTableProps)
const emit = defineEmits(attributeTableEmits)

const ns = useNamespace('attribute-table')

const { layerParams, activeTabKey, queryOtherOptions } = useAttributeTable(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
