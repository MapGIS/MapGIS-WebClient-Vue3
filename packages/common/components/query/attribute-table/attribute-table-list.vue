<template>
  <div :class="ns.e('list')">
    <a-tabs type="editable-card" hide-add size="small" :tabBarGutter="0" :destroyInactiveTabPane="true">
      <a-tab-pane
        v-for="sublayer in layerParams.sublayers"
        :key="sublayer.layer.id"
        :tab="sublayer.layer.title"
        :closable="false"
      >
        <attribute-table-normal :layerParams="sublayer" :queryOtherOptions="queryOtherOptions" />
      </a-tab-pane>
      <template #rightExtra>
        <mapgis-ui-icon-identity
          title="导出所有属性表"
          :class="[ns.e('operation'), ns.em('operation', 'export')]"
          icon="mapgis-export"
          :width="16"
          :height="16"
        />
      </template>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import type { QueryLayerParams, QueryOtherOptions } from '@mapgis/webclient-vue3-common-components'
import AttributeTableNormal from './attribute-table-normal.vue'

defineOptions({
  name: 'AttributeTableList'
})

defineProps({
  layerParams: {
    type: Object as PropType<QueryLayerParams>
  },
  queryOtherOptions: {
    type: Object as PropType<QueryOtherOptions>
  }
})

const ns = useNamespace('attribute-table')
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
