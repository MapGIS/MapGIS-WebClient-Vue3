<template>
  <div :class="[ns.b()]">
    <a-skeleton v-if="loading" />
    <a-tabs v-else v-model:activeKey="activeTabKey" type="card" hide-add size="small" :tabBarGutter="0">
      <a-tab-pane
        v-if="layerParams.sublayers"
        v-for="sublayer in layerParams.sublayers"
        :key="getLayerProperty(sublayer.layer, 'id')"
        :tab="getLayerProperty(sublayer.layer, 'title')"
        :closable="false"
      >
        <mapgis-attribute-table
          :layerParams="sublayer"
          :queryOtherOptions="queryOtherOptions"
          :queryShowStyle="queryShowStyle"
          :customMaxHeight="customMaxHeight"
          :isActive="activeTabKey === getLayerProperty(sublayer.layer, 'id')"
          :enableFilter="enableFilter"
          :enableStatistics="enableStatistics"
          @attributeTableRowClick="emit('attributeTableRowClick', $event)"
          @attributeTableRowDoubleClick="emit('attributeTableRowDoubleClick', $event)"
          @beforePopupOpen="emit('beforePopupOpen', $event)"
          @afterPopupClosed="emit('afterPopupClosed', $event)"
        >
          <template #toolbar="toolbarProps">
            <slot name="toolbar" v-bind="toolbarProps"></slot>
          </template>
        </mapgis-attribute-table>
      </a-tab-pane>
      <template #rightExtra>
        <a-row>
          <mapgis-ui-icon-identity
            v-if="exportable"
            title="导出所有属性表"
            :class="[ns.e('operation')]"
            icon="mapgis-export"
            :width="18"
            :height="18"
            @click="handleExport"
          />
          <mapgis-ui-icon-identity
            v-if="closable"
            title="关闭"
            :class="[ns.e('operation')]"
            icon="mapgis-close"
            :width="18"
            :height="18"
            @click="emit('close')"
          />
        </a-row>
      </template>
    </a-tabs>
    <mapgis-ui-mask :parentDivElement="maskParentDivElement" :loading="maskShow" :text="maskText" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableListProps, attributeTableListEmits } from './types'
import { useAttributeTableList } from './use-attribute-table-list'

defineOptions({
  name: 'MapgisAttributeTableList'
})

const props = defineProps(attributeTableListProps)
const emit = defineEmits(attributeTableListEmits)

const ns = useNamespace('attribute-table-list')

const { activeTabKey, loading, exportable, maskShow, maskText, getLayerProperty, maskParentDivElement, handleExport } =
  useAttributeTableList(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
