<template>
  <div :class="[ns.b()]">
    <slot></slot>
    <div style="clear: both"></div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { colorCheckboxGroupProps, colorCheckboxGroupEmits } from './types'
import { useColorCheckboxGroup } from './use-color-checkbox-group'

defineOptions({
  name: 'MapgisUiColorCheckboxGroup'
})

const props = defineProps(colorCheckboxGroupProps)
const emit = defineEmits(colorCheckboxGroupEmits)

const ns = useNamespace('ui-color-checkbox-group')

const {} = useColorCheckboxGroup(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
