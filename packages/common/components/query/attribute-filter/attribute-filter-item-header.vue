<template>
  <div :class="[ns.b()]">
    <mapgis-ui-icon-identity :class="[ns.e('icon')]" :icon="state.icon" :width="18" :height="18" />
    <span :title="state.baseExpression">
      {{ state.baseExpression }}
    </span>
    <div :class="[ns.e('actions')]">
      <template v-for="command in state.commands" :key="command.id">
        <div :class="[ns.e('action')]" :title="command.label" @click.prevent="command.action">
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
import { BaseExpression, baseExpressionToSQL } from './attribute-filter-expression'

const props = defineProps({
  expression: {
    type: Object as PropType<BaseExpression>
  }
})

const emit = defineEmits({
  delete: () => true
})

const ns = useNamespace('attribute-filter-item-header')

defineOptions({
  name: 'MapgisAttributeFilterItemHeader'
})

const state = reactive({
  commands: [
    {
      id: 'delete',
      icon: 'mapgis-delete',
      label: '删除',
      action: handleDeleteItem
    }
  ],
  baseExpression: '',
  icon: '<svg t="1756292572702" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="13162" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32"><path d="M902.4 123v778.4H124V123h778.4m28.8-58.8h-836c-16.6 0-30 13.4-30 30v836c0 16.6 13.4 30 30 30h836c16.6 0 30-13.4 30-30v-836c0-16.5-13.4-30-30-30z" p-id="13163"></path><path d="M288.8 627.6c-25.6 0-46-6.3-61.4-18.8S203 579.7 200.5 559h53.3c1.9 8.5 5.8 15.1 12 19.6 6.9 5.2 15.4 7.8 25.4 7.8h10c22.8 0 36.2-10.7 36.2-30.5 0-13.2-7.8-22-23.2-26.2l-50.6-14c-38.1-10.7-57-31.3-57-62.1 0-20.6 7.8-37.6 23.5-50.6s36.7-19.6 63-19.6h11.7c22.5 0 41.1 4.9 55.9 14.7 16.2 10.7 26.2 26.7 30 48.1h-53.1c-3.6-14.4-15.1-21.5-34.2-21.5h-11c-8.3 0-15.2 2-20.6 6.3-5.9 4.6-9 10.8-9 19 0 10.3 6.1 17.3 18.4 20.6l54.8 15.1c38.4 10.5 57.5 32.2 57.5 65 0 24.9-9.8 44.3-29.6 58.4-17.4 12.4-39.3 18.6-65.2 18.6l-9.9-0.1zM423.1 497c0-38.1 11-66.9 33-86.5 20.3-18.1 45.7-27.1 76-27.1 30.5 0 55.9 9.1 76.3 27.3 21.8 19.5 32.7 48.2 32.7 86.3v17.1c0 38.3-10.8 67-32.7 86.3-3.9 3.6-7.4 6.3-10.7 8.3l43.3 49.6h-58.6L554.1 626c-6.9 1.2-14.4 1.7-22.2 1.7-30.3 0-55.7-9-76.2-27.1-21.8-19.5-32.8-48.4-32.8-86.8V497h0.2z m58.7 17.4c0 34.5 10.2 56.5 30.6 66.2 5.6 2.7 12 4.1 19.6 4.1 14 0 25.6-5.1 34.7-15.4 10.3-11.7 15.6-30 15.6-54.8v-17.8c0-14.4-1.5-26.4-4.7-35.9-4.9-14.6-13.4-24.7-25.6-30.3-5.6-2.5-12.4-3.9-20-3.9-13.9 0-25.4 5.1-34.5 15.2-10.5 11.7-15.7 30-15.7 54.8v17.8zM743.1 386.4V581h96.3v43.2h-154V386.4h57.7z" p-id="13164"></path></svg>'
})

watch(
  () => props.expression,
  () => {
    state.baseExpression = baseExpressionToSQL(props.expression)
  },
  {
    immediate: true,
    deep: true
  }
)

function handleDeleteItem() {
  emit('delete')
}
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
