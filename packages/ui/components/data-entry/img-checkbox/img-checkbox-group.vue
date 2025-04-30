<template>
  <div :class="[ns.b()]" style="display: flex">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { imgCheckboxGroupProps, imgCheckboxGroupEmits } from './types'
import { useImgCheckboxGroup } from './use-img-checkbox-group'

defineOptions({
  name: 'MapgisUiImgCheckboxGroup'
})

const props = defineProps(imgCheckboxGroupProps)
const emit = defineEmits(imgCheckboxGroupEmits)

const ns = useNamespace('ui-img-checkbox-group')

const {} = useImgCheckboxGroup(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
