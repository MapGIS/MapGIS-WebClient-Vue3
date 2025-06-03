<template>
  <mapgis-basic-measure
    :class="[ns.b()]"
    :measureItems="measureItems"
    @itemChange="handleItemChange"
    @styleChange="handleStyleChange"
    @clear="clear"
  >
    <template #config>
      <a-form-item label="实时计算" v-show="showRuntimeResultSwitch">
        <a-switch v-model:checked="showRuntimeResult" size="small"> </a-switch>
      </a-form-item>
    </template>
  </mapgis-basic-measure>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneMeasureProps, sceneMeasureEmits } from './types'
import { useSceneMeasure } from './use-scene-measure'

defineOptions({
  name: 'Mapgis3dSceneMeasure'
})

const props = defineProps(sceneMeasureProps)
const emit = defineEmits(sceneMeasureEmits)

const ns = useNamespace('3d-scene-measure')

const { measureItems, showRuntimeResult, showRuntimeResultSwitch, handleItemChange, handleStyleChange, clear } =
  useSceneMeasure(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
