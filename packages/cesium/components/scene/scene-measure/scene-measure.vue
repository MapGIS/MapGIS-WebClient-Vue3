<template>
  <div :class="[ns.b()]">
    <mapgis-basic-measure
      :measureItems="measureItems"
      @activeId="updateActiveId"
      @style="updateStyle"
      @clear="clear"
    ></mapgis-basic-measure>
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
      v-show="showRuntimeResultSwitch"
    >
      <a-form-item label="实时计算">
        <a-switch v-model:checked="showRuntimeResult" size="small"> </a-switch>
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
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

const { measureItems, extensions, showRuntimeResult, showRuntimeResultSwitch, updateActiveId, updateStyle, clear } =
  useSceneMeasure(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
