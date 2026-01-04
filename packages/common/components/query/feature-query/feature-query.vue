<template>
  <div :class="[ns.b()]">
    <mapgis-ui-toolbar :bordered="false" size="small">
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command
          v-for="(item, i) in queryItems"
          :key="i"
          :title="item.label"
          :icon="item.icon"
          :active="item.id === activeId"
          size="small"
          @click="handleQueryClick(item)"
        />
      </mapgis-ui-toolbar-command-group>
      <mapgis-ui-toolbar-space></mapgis-ui-toolbar-space>
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command title="清除绘制" icon="mapgis-clear" @click="clearState" />
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="保留绘制区域">
        <a-switch v-model:checked="geometryVisible" size="small" />
      </a-form-item>
      <template v-if="!queryLayers">
        <a-form-item label="图层选择模式">
          <a-select v-model:value="queryLayerSelectMode">
            <a-select-option value="all">查询全部图层</a-select-option>
            <a-select-option value="selected">查询选择图层</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="查询图层" v-show="queryLayerSelectMode === 'selected'">
          <mapgis-layer-select
            ref="layerSelectRef"
            v-model:value="selectedQueryLayerIds"
            :layerTypes="layerTypes"
            :sublayerTypes="sublayerTypes"
            :multiple="true"
            treeDefaultExpandAll
          />
        </a-form-item>
      </template>
      <template v-if="showBufferConfig">
        <a-form-item label="缓冲距离" v-if="bufferUnit == 'pixel'">
          <mapgis-ui-input-number-panel
            v-model:value="bufferDistance"
            size="medium"
            :range="[1, 20]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
        <a-form-item label="缓冲距离" v-else>
          <a-input-number v-model:value="bufferDistance" :min="1" :step="1" />
        </a-form-item>
        <a-form-item label="缓冲单位">
          <a-select v-model:value="bufferUnit" :options="unitArrayOptions" @change="handleBufferUnitChange"></a-select>
        </a-form-item>
      </template>
      <slot name="config"></slot>
    </mapgis-ui-setting-form>
    <teleport
      :to="attributeTableContainerElement"
      v-if="queryResult.inAttributeTable && attributeTableContainerElement"
    >
      <mapgis-ui-collapse-button
        :class="[attributeTableCollapsed && ns.em('attribute-table-container', 'hide-button')]"
        v-model:collapsed="attributeTableCollapsed"
        direction="top"
        ghost
      />
      <mapgis-attribute-table-composer
        :layersParams="layersParams"
        :queryOtherOptions="queryOtherOptions"
        :queryShowStyle="queryShowStyle"
        :customMaxHeight="getAttributeTableMaxHeight"
        closable
        @close="destroyAttributeTable"
      >
      </mapgis-attribute-table-composer>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { featureQueryProps, featureQueryEmits } from './types'
import { useFeatureQuery } from './use-feature-query'

defineOptions({
  name: 'MapgisFeatureQuery'
})

const props = defineProps(featureQueryProps)
const emit = defineEmits(featureQueryEmits)

const ns = useNamespace('feature-query')

const layerSelectRef = ref()

const {
  queryItems,
  selectedQueryLayerIds,
  queryLayerSelectMode,
  queryLayers,
  geometryVisible,
  bufferDistance,
  bufferUnit,
  activeId,
  layerTypes,
  sublayerTypes,
  layersParams,
  queryOtherOptions,
  queryResult,
  attributeTableContainerElement,
  attributeTableCollapsed,
  // 下面是普通数据
  unitArrayOptions,
  // 下面是计算属性
  showBufferConfig,
  // 下面是方法
  getAttributeTableMaxHeight,
  destroyAttributeTable,
  handleQueryClick,
  handleBufferUnitChange,
  updateActiveQueryItem,
  updateGeometry,
  query,
  clearState
} = useFeatureQuery(props, emit, layerSelectRef)

defineExpose({
  updateActiveQueryItem,
  updateGeometry,
  query,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/attribute-table.less';
</style>
