<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="过滤图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="过滤图层" v-else>
        <div
          v-if="attributeFilterLayerTitlePair"
          :title="attributeFilterLayerTitlePair.tip"
          :class="ns.e('layer-name')"
        >
          {{ attributeFilterLayerTitlePair.title }}
        </div>
      </a-form-item>
      <a-form-item
        label="过滤方式"
        v-if="showAttributeSearchType"
        tooltip="两种查询方式不能同时生效，只生效当前选择的过滤的方式"
      >
        <a-select v-model:value="searchType">
          <a-select-option value="condition">属性条件</a-select-option>
          <a-select-option value="featureId">要素ID</a-select-option>
        </a-select>
      </a-form-item>
      <template v-if="isConditionSearch">
        <div :class="ns.e('filter-actions')">
          <div>
            <a-button type="primary" size="small" :disabled="!attributeFilterEnabled" @click="handleAddExpression">
              <template #icon>
                <mapgis-ui-iconfont type="mapgis-plus" />
              </template>
              添加表达式
            </a-button>
            <a-button size="small" :disabled="!attributeFilterEnabled" @click="handleAddExpressionGroup">
              <template #icon>
                <mapgis-ui-iconfont type="mapgis-plus" />
              </template>
              添加集合
            </a-button>
          </div>
          <div
            :class="[
              ns.e('filter-action'),
              ns.e('filter-action-clear'),
              !attributeFilterEnabled && ns.em('filter-action', 'disabled')
            ]"
            @click="handleClearExpressions"
          >
            <mapgis-ui-iconfont type="mapgis-clear" title="全部清除" />
          </div>
        </div>
        <div :class="ns.e('operator-switch')">
          <a-select v-if="compoundExpression.expressions.length > 1" v-model:value="compoundExpression.operator">
            <a-select-option value="AND"> 匹配所有表达式 </a-select-option>
            <a-select-option value="OR"> 匹配任意表达式 </a-select-option>
          </a-select>
        </div>
        <a-collapse accordion v-model:activeKey="compoundExpression.activeId">
          <a-collapse-panel v-for="(expression, index) in compoundExpression.expressions" :key="expression.id">
            <template #header>
              <AttributeFilterItemHeader
                v-if="expression.type === 'base'"
                :expression="expression"
                @delete="handleDeleteExpression(index)"
              >
              </AttributeFilterItemHeader>
              <AttributeFilterGroupHeader
                v-if="expression.type === 'group'"
                :expression="expression"
                @add="compoundExpression.activeId = expression.id"
                @delete="handleDeleteExpression(index)"
              >
              </AttributeFilterGroupHeader>
            </template>
            <AttributeFilterItem
              v-if="expression.type === 'base'"
              :expression="expression"
              :fields="fields"
              :layerService="layerService"
              :layerQueryOptions="layerQueryOptions"
            >
            </AttributeFilterItem>
            <AttributeFilterGroup
              v-if="expression.type === 'group'"
              :expression="expression"
              :fields="fields"
              :layerService="layerService"
              :layerQueryOptions="layerQueryOptions"
            >
            </AttributeFilterGroup>
          </a-collapse-panel>
        </a-collapse>
        <mapgis-ui-group-tab title="生成SQL" :isTitleBold="false" />
        <a-textarea :value="filterExpression" :auto-size="{ minRows: 3, maxRows: 3 }" readonly />
      </template>
      <a-form-item v-if="isFeatureIdSearch" label="要素ID" tooltip="根据要素唯一ID快速查询">
        <a-select
          v-model:value="featureIds"
          placeholder="请输入或选择查询值"
          mode="multiple"
          allowClear
          :disabled="!valueOptions.length"
          :class="ns.e('options')"
        >
          <a-select-option v-for="value in valueOptions" :key="value" :title="value">
            {{ value }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </mapgis-ui-setting-form>
    <a-button-group :class="ns.e('footer')">
      <a-button type="primary" block :disabled="!attributeFilterEnabled" @click="apply">应用</a-button>
      <a-button block :disabled="!attributeFilterEnabled" @click="reset">重置</a-button>
    </a-button-group>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeFilterProps, attributeFilterEmits } from './types'
import { useAttributeFilter } from './use-attribute-filter'
import AttributeFilterItem from './attribute-filter-item.vue'
import AttributeFilterGroup from './attribute-filter-group.vue'
import AttributeFilterItemHeader from './attribute-filter-item-header.vue'
import AttributeFilterGroupHeader from './attribute-filter-group-header.vue'

defineOptions({
  name: 'MapgisAttributeFilter'
})

const props = defineProps(attributeFilterProps)
const emit = defineEmits(attributeFilterEmits)

const ns = useNamespace('attribute-filter')

const layerSelectRef = ref()

const {
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  fields,
  filterExpression,
  compoundExpression,
  layerService,
  searchType,
  featureIds,
  valueOptions,
  // 下面是计算属性
  attributeFilterLayerTitlePair,
  attributeFilterEnabled,
  showLayerSelect,
  isConditionSearch,
  isFeatureIdSearch,
  // 下面是方法
  clearState,
  apply,
  reset,
  handleLayerSelectChange,
  handleAddExpression,
  handleAddExpressionGroup,
  handleDeleteExpression,
  handleClearExpressions
} = useAttributeFilter(props, emit, layerSelectRef)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
