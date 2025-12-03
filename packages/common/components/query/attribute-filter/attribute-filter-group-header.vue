<template>
  <div :class="[ns.b()]">
    <mapgis-ui-icon-identity :class="[ns.e('icon')]" :icon="state.icon" :width="20" :height="20" />
    <span :title="state.logicalExpressionGroup">
      {{ state.logicalExpressionGroup }}
    </span>
    <div :class="[ns.e('actions')]">
      <template v-for="command in state.commands" :key="command.id">
        <div :class="[ns.e('action')]" :title="command.label" @click.stop="command.action">
          <mapgis-ui-icon-identity :class="ns.em('action', 'icon')" :icon="command.icon" :width="14" :height="14">
          </mapgis-ui-icon-identity>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { PropType } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import {
  LogicalExpressionGroup,
  createBaseExpression,
  logicalExpressionGroupToSQL
} from './attribute-filter-expression'

const props = defineProps({
  expression: {
    type: Object as PropType<LogicalExpressionGroup>
  }
})

const emit = defineEmits({
  add: () => true,
  delete: () => true
})

const ns = useNamespace('attribute-filter-group-header')

defineOptions({
  name: 'MapgisAttributeFilterGroupHeader'
})

const state = reactive({
  commands: [
    {
      id: 'plus',
      icon: 'mapgis-plus',
      label: '添加表达式',
      action: handleAddItem
    },
    {
      id: 'delete',
      icon: 'mapgis-delete',
      label: '删除',
      action: handleDeleteItem
    }
  ],
  logicalExpressionGroup: '',
  icon: '<svg t="1756292493596" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10316" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32"><path d="M857.09375 924.59375H294.734375c-37.96875 0-68.34375-30.796875-68.34375-68.34375V293.890625c0-37.96875 30.796875-68.34375 68.34375-68.34375h561.9375c37.96875 0 68.34375 30.796875 68.34375 68.34375v561.9375c0.421875 37.96875-30.375 68.765625-67.921875 68.765625zM294.734375 277.859375c-8.859375 0-16.03125 7.171875-16.03125 16.03125v561.9375c0 8.859375 7.171875 16.03125 16.03125 16.03125h561.9375c8.859375 0 16.03125-7.171875 16.03125-16.03125V293.890625c0-8.859375-7.171875-16.03125-16.03125-16.03125H294.734375z" p-id="10317"></path><path d="M229.34375 795.921875c-72.140625 0-130.78125-58.640625-130.78125-130.78125V165.640625c0-37.96875 30.796875-68.34375 68.34375-68.34375h499.921875c72.140625 0 130.78125 58.640625 130.78125 130.78125h-52.734375c0-43.03125-35.015625-78.046875-78.046875-78.046875H166.90625c-8.859375 0-16.03125 7.171875-16.03125 16.03125v499.921875c0 43.03125 35.015625 78.046875 78.046875 78.046875v51.890625z" p-id="10318"></path><path d="M432.6875 560.515625c-30.796875-20.25-45.140625-29.953125-45.140625-42.1875 0-12.65625 11.8125-13.078125 18.5625-12.65625 7.171875 0.421875 58.640625 0.421875 58.640625 0.421875V465.59375H386.28125c-13.078125 0-38.8125 15.1875-45.984375 39.65625-4.640625 16.875 2.109375 33.328125 3.375 36.703125 2.109375 5.0625 5.90625 12.65625 16.453125 23.203125 28.6875 29.53125 59.90625 34.171875 63.703125 52.734375 0.421875 1.6875 1.265625 6.328125-1.265625 10.546875-3.375 5.484375-10.96875 7.59375-16.03125 7.59375H339.453125v42.1875s48.9375 0.421875 78.046875 0 53.15625-24.46875 53.15625-53.15625-7.59375-44.296875-37.96875-64.546875zM590.046875 461.796875c-59.0625 0-107.15625 49.359375-107.15625 110.109375 0 45.140625 26.15625 85.21875 67.078125 102.09375l14.765625-35.859375c-26.15625-10.96875-43.453125-37.125-43.453125-66.65625 0-39.234375 30.796875-71.296875 68.765625-71.296875s68.765625 32.0625 68.765625 71.296875c0 29.53125-17.296875 55.265625-42.609375 66.234375v-38.390625h-38.390625v125.296875h38.390625v-46.40625c48.09375-12.234375 81.421875-55.6875 81.421875-106.734375-0.421875-60.328125-48.515625-109.6875-107.578125-109.6875zM773.5625 638.140625c-11.8125 0-21.515625-9.703125-21.515625-21.515625V465.59375h-38.390625v151.03125c0 32.90625 27 59.90625 59.90625 59.90625h38.8125v-38.390625H773.5625z" p-id="10319"></path></svg>'
})

watch(
  () => props.expression,
  () => {
    state.logicalExpressionGroup = logicalExpressionGroupToSQL(props.expression)
  },
  {
    immediate: true,
    deep: true
  }
)

function handleAddItem() {
  const baseExpression = createBaseExpression()

  props.expression.activeId = baseExpression.id
  props.expression.expressions.push(baseExpression)

  emit('add')
}

function handleDeleteItem() {
  emit('delete')
}
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
