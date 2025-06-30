<template>
  <mapgis-basic-measure
    ref="basicMeasureRef"
    :class="[ns.b()]"
    :measureItems="measureItems"
    :measureStyle="measureStyle"
    :continueDrawing="continueDrawing"
    @itemChange="handleItemChange"
    @styleChange="handleStyleChange"
    @clear="clearExtendedState"
  >
    <template #config>
      <a-form-item v-if="showRuntimeResultSwitch">
        <template #label>
          <span style="padding-right: 4px">实时计算</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>修改后，下一次量算生效</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-switch v-model:checked="realtime" size="small"> </a-switch>
      </a-form-item>
      <slot name="config"></slot>
    </template>
  </mapgis-basic-measure>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneMeasureProps, sceneMeasureEmits } from './types'
import { useSceneMeasure } from './use-scene-measure'

defineOptions({
  name: 'Mapgis3dSceneMeasure'
})

const props = defineProps(sceneMeasureProps)
const emit = defineEmits(sceneMeasureEmits)

const ns = useNamespace('3d-scene-measure')

const basicMeasureRef = ref()

const {
  measureItems,
  measureStyle,
  continueDrawing,
  realtime,
  showRuntimeResultSwitch,
  handleItemChange,
  handleStyleChange,
  updateActiveMeasureItem,
  clearExtendedState,
  clearState
} = useSceneMeasure(props, emit, basicMeasureRef)

defineExpose({
  updateActiveMeasureItem,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
