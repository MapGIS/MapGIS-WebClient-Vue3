<template>
  <div :class="[ns.b()]">
    <a-space direction="vertical" :class="ns.e('expression')" :size="4">
      <a-select
        v-model:value="expression.field"
        placeholder="请选择字段"
        :dropdownMatchSelectWidth="false"
        @change="handleExpressionChange"
      >
        <a-select-option v-for="field in validFields" :key="field.name">
          <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
        </a-select-option>
      </a-select>
      <a-select
        v-model:value="expression.operator"
        placeholder="请选择运算符"
        :dropdownMatchSelectWidth="false"
        @change="handleExpressionChange"
      >
        <a-select-option v-for="operator in validOperators" :key="operator.value">
          <span :title="operator.label"> {{ operator.label }}</span>
        </a-select-option>
      </a-select>
      <a-row v-if="!isNullOperator">
        <a-col :span="24">
          <a-row v-if="isBetweenOperator" :gutter="4" :class="ns.e('expression')">
            <a-col :span="12">
              <a-input-number placeholder="起始值" v-model:value="expression.value[0]" />
            </a-col>
            <a-col :span="12">
              <a-input-number placeholder="结束值" v-model:value="expression.value[1]" />
            </a-col>
          </a-row>
          <a-input-number
            v-else-if="isNumberValue"
            placeholder="请输入值"
            v-model:value="expression.value"
            :class="ns.e('options')"
          >
            <template #addonAfter v-if="isUniqueField">
              <!-- dropdownMatchSelectWidth为false会关闭虚拟滚动，数据量大的情况下会导致滚动卡顿问题 -->
              <a-select
                v-model:value="expression.value"
                :dropdownStyle="{
                  minWidth: '100px'
                }"
              >
                <a-select-option v-for="value in valueOptions" :key="value" :title="value">
                  {{ value }}
                </a-select-option>
              </a-select>
            </template>
          </a-input-number>
          <a-input v-else placeholder="请输入值" v-model:value="expression.value" :class="ns.e('options')">
            <template #addonAfter v-if="isUniqueField">
              <a-select
                v-model:value="expression.value"
                :dropdownStyle="{
                  minWidth: '100px'
                }"
              >
                <a-select-option v-for="value in valueOptions" :key="value" :title="value">
                  {{ value }}
                </a-select-option>
              </a-select>
            </template>
          </a-input>
        </a-col>
      </a-row>
    </a-space>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { useAttributeFilterItem } from './use-attribute-filter-item'
import { BaseExpression } from './attribute-filter-expression'
import { LayerQueryOptions } from '../feature-query/types'

const props = defineProps({
  expression: {
    type: Object as PropType<BaseExpression>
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

const ns = useNamespace('attribute-filter-item')

defineOptions({
  name: 'MapgisAttributeFilterItem'
})

const {
  valueOptions,
  isNumberValue,
  isUniqueField,
  // 下面是计算属性
  validFields,
  validOperators,
  isBetweenOperator,
  isNullOperator,
  // 下面是方法
  handleExpressionChange
} = useAttributeFilterItem(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
