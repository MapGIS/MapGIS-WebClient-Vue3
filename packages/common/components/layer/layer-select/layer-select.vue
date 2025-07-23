<template>
  <a-tree-select
    :class="[ns.b()]"
    v-bind="attrs"
    :value="props.value"
    :tree-data="treeLayers"
    :height="props.height"
    :fieldNames="props.fieldNames"
    :tree-checkable="props.multiple"
    :max-tag-count="props.maxTagCount"
    :max-tag-text-length="props.maxTagTextLength"
    :dropdownMatchSelectWidth="props.dropdownMatchSelectWidth"
    tree-node-filter-prop="title"
    @change="onChange"
  >
  </a-tree-select>
</template>

<script setup lang="ts">
import { useAttrs } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerSelectProps, layerSelectEmits } from './types'
import { useLayerSelect } from './use-layer-select'

defineOptions({
  name: 'MapgisLayerSelect',
  inheritAttrs: false
})

const props = defineProps(layerSelectProps)
const emit = defineEmits(layerSelectEmits)
const attrs = useAttrs()

const ns = useNamespace('layer-select')

const {
  treeLayers,
  onChange,
  getSelectInnerLayers,
  getSelectLayers,
  getAllLayers,
  updateLayers,
  getUnselectedLayerIds
} = useLayerSelect(props, emit)

defineExpose({
  getSelectInnerLayers,
  getSelectLayers,
  getAllLayers,
  updateLayers,
  getUnselectedLayerIds
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
