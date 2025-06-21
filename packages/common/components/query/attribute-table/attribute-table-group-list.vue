<template>
  <div :class="[ns.b()]">
    <a-tabs type="card" hide-add size="small" :tabBarGutter="0" :destroyInactiveTabPane="true">
      <a-tab-pane
        v-for="layerParam in layersParams"
        :key="getLayerProperty(layerParam.layer, 'id')"
        :tab="getLayerProperty(layerParam.layer, 'title')"
      >
        <mapgis-attribute-table-list
          v-if="layerParam.sublayers"
          :layerParams="layerParam"
          :queryOtherOptions="queryOtherOptions"
          :customMaxHeight="customMaxHeight"
        >
          <template #toolbar>
            <slot name="toolbar" />
          </template>
        </mapgis-attribute-table-list>
        <mapgis-attribute-table
          v-else
          :layerParams="layerParam"
          :queryOtherOptions="queryOtherOptions"
          :customMaxHeight="customMaxHeight"
        >
          <template #toolbar>
            <slot name="toolbar" />
          </template>
        </mapgis-attribute-table>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableGroupListProps, attributeTableGroupListEmits } from './types'
import { useAttributeTableGroupList } from './use-attribute-table-group-list'

defineOptions({
  name: 'MapgisAttributeTableGroupList'
})

const props = defineProps(attributeTableGroupListProps)
const emit = defineEmits(attributeTableGroupListEmits)

const ns = useNamespace('attribute-table-group-list')

const { getLayerProperty } = useAttributeTableGroupList(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
