<template>
  <div :class="[ns.b()]">
    <div :class="ns.e('operator-switch')">
      <a-select v-if="expression.expressions.length > 1" v-model:value="expression.operator">
        <a-select-option value="AND"> 匹配所有表达式 </a-select-option>
        <a-select-option value="OR"> 匹配任意表达式 </a-select-option>
      </a-select>
    </div>
    <a-collapse accordion v-model:activeKey="expression.activeId">
      <a-collapse-panel v-for="(subExpression, index) in expression.expressions" :key="subExpression.id">
        <template #header>
          <AttributeFilterItemHeader
            v-if="subExpression.type === 'base'"
            :expression="subExpression"
            @delete="handleDeleteExpression(index)"
          >
          </AttributeFilterItemHeader>
        </template>
        <AttributeFilterItem
          v-if="subExpression.type === 'base'"
          :expression="subExpression"
          :fields="fields"
          :layerService="layerService"
          :layerQueryOptions="layerQueryOptions"
        >
        </AttributeFilterItem>
      </a-collapse-panel>
    </a-collapse>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { useAttributeFilterGroup } from './use-attribute-filter-group'
import AttributeFilterItem from './attribute-filter-item.vue'
import AttributeFilterItemHeader from './attribute-filter-item-header.vue'
import { LogicalExpressionGroup } from './attribute-filter-expression'
import type { LayerQueryOptions } from '../feature-query/types'

const props = defineProps({
  expression: {
    type: Object as PropType<LogicalExpressionGroup>
  },
  fields: {
    type: Array
  },
  layerService: {
    type: Object
  },
  layerQueryOptions: {
    type: Object as PropType<LayerQueryOptions>
  }
})

const emit = defineEmits({})

const ns = useNamespace('attribute-filter-group')

defineOptions({
  name: 'MapgisAttributeFilterGroup'
})

const { handleDeleteExpression } = useAttributeFilterGroup(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
