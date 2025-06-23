<template>
  <div :class="[ns.b()]">
    <a-tabs type="card" hide-add size="small" :tabBarGutter="0" :destroyInactiveTabPane="true">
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
          :customMaxHeight="customMaxHeight"
        >
          <template #toolbar>
            <slot name="toolbar" />
          </template>
        </mapgis-attribute-table>
      </a-tab-pane>
      <template #rightExtra>
        <a-row>
          <mapgis-ui-icon-identity
            title="导出所有属性表"
            :class="[ns.e('operation')]"
            icon="mapgis-export"
            :width="16"
            :height="16"
            @click="handleExport"
          />
          <mapgis-ui-icon-identity
            v-if="closable"
            title="关闭"
            :class="[ns.e('operation')]"
            icon="mapgis-close"
            :width="16"
            :height="16"
            @click="emit('close')"
          />
        </a-row>
      </template>
    </a-tabs>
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

const { getLayerProperty, handleExport } = useAttributeTableList(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
