<template>
  <div :class="[ns.b()]">
    <a-tabs v-if="layersParams" type="card" hide-add size="small" :tabBarGutter="0" :destroyInactiveTabPane="true">
      <a-tab-pane
        v-for="layerParams in layersParams"
        :key="getLayerProperty(layerParams.layer, 'id')"
        :tab="getLayerProperty(layerParams.layer, 'title')"
      >
        <mapgis-attribute-table-list
          v-if="layerParams.sublayers"
          :layerParams="layerParams"
          :queryOtherOptions="queryOtherOptions"
          :customMaxHeight="customMaxHeight"
        >
          <template #toolbar>
            <slot name="toolbar" />
          </template>
        </mapgis-attribute-table-list>
        <mapgis-attribute-table
          v-else
          :layerParams="layerParams"
          :queryOtherOptions="queryOtherOptions"
          :customMaxHeight="customMaxHeight"
        >
          <template #toolbar>
            <slot name="toolbar" />
          </template>
        </mapgis-attribute-table>
      </a-tab-pane>
      <template #rightExtra>
        <mapgis-ui-icon-identity
          v-if="closable"
          title="关闭"
          :class="[ns.e('operation')]"
          icon="mapgis-close"
          :width="16"
          :height="16"
          @click="emit('close')"
        />
      </template>
    </a-tabs>
    <template v-if="layerParams">
      <mapgis-attribute-table-list
        v-if="layerParams.sublayers"
        :layerParams="layerParams"
        :queryOtherOptions="queryOtherOptions"
        :customMaxHeight="customMaxHeight"
        :closable="closable"
      >
        <template #toolbar>
          <slot name="toolbar" />
        </template>
      </mapgis-attribute-table-list>
      <mapgis-attribute-table
        v-else
        :layerParams="layerParams"
        :queryOtherOptions="queryOtherOptions"
        :customMaxHeight="customMaxHeight"
        :closable="closable"
        @close="emit('close')"
      >
        <template #toolbar>
          <slot name="toolbar" />
        </template>
      </mapgis-attribute-table>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableComposerProps, attributeTableComposerEmits } from './types'
import { useAttributeTableComposer } from './use-attribute-table-composer'

defineOptions({
  name: 'MapgisAttributeTableComposer'
})

const props = defineProps(attributeTableComposerProps)
const emit = defineEmits(attributeTableComposerEmits)

const ns = useNamespace('attribute-table-composer')

const { getLayerProperty } = useAttributeTableComposer(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
