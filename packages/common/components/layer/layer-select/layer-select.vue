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
    :dropdown-render="dropdownRender"
    tree-node-filter-prop="title"
    @change="onChange"
  >
  </a-tree-select>
</template>

<script setup lang="ts">
import { useAttrs, h } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerSelectProps, layerSelectEmits } from './types'
import { useLayerSelect } from './use-layer-select'
import { Checkbox, Divider } from 'ant-design-vue'

defineOptions({
  name: 'MapgisLayerSelect',
  inheritAttrs: false
})

const props = defineProps(layerSelectProps)
const emit = defineEmits(layerSelectEmits)
const attrs = useAttrs()

const ns = useNamespace('layer-select')

// 自定义下拉框渲染，只支持函数类型渲染
const dropdownRender = ({ menuNode }) => {
  if (props.multiple && treeLayers.value?.length) {
    // 必须是多选模式下才显示全选按钮
    return h('div', { class: ns.e('dropdown') }, [
      h(
        Checkbox,
        {
          onChange: toggleCheckAll,
          style: { marginLeft: '8px' }
        },
        () => h('span', { style: { paddingLeft: '4px' } }, '全选/全不选')
      ),
      h(Divider, { style: { margin: '6px 0 6px' } }),
      menuNode
    ])
  }

  return menuNode
}

const {
  treeLayers,
  onChange,
  getSelectInnerLayers,
  getUnSelectInnerLayers,
  getSelectLayers,
  getAllLayers,
  updateLayers,
  getUnselectedLayerIds,
  toggleCheckAll
} = useLayerSelect(props, emit)

defineExpose({
  getSelectInnerLayers,
  getUnSelectInnerLayers,
  getSelectLayers,
  getAllLayers,
  updateLayers,
  getUnselectedLayerIds
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
