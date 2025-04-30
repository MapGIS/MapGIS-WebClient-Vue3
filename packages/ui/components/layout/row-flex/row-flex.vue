<template>
  <a-row :class="[ns.b(), type && ns.m(`${type}`)]" :align="align" :justify="justify" :gutter="gutter">
    <a-col :span="labelSpan" :title="title || label" :style="labelStyle" :class="ns.e('col-left')">
      <slot v-if="$slots.label || label" name="label"> {{ label }}{{ isColon }}</slot>
    </a-col>
    <a-col :span="contentSpan" :style="contentStyle">
      <slot />
    </a-col>
  </a-row>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { rowFlexProps, rowFlexEmits } from './types'
import { useRowFlex } from './use-row-flex'

defineOptions({
  name: 'MapgisUiRowFlex'
})

const props = defineProps(rowFlexProps)
const emit = defineEmits(rowFlexEmits)

const ns = useNamespace('ui-row-flex')

const { isColon, labelSpan, contentSpan, labelStyle, contentStyle } = useRowFlex(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
