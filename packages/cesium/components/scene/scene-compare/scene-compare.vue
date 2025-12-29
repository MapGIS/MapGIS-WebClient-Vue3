<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="图层">
        <mapgis-layer-select
          ref="layerSelectRef"
          :checkStrictly="false"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          v-model:value="checkedLayerIds"
        />
      </a-form-item>
      <a-form-item label="使用卷帘">
        <a-switch v-model:checked="useCompare" size="small" />
      </a-form-item>
      <div v-if="useCompare">
        <a-form-item label="卷帘模式">
          <a-select v-model:value="mode">
            <a-select-option v-for="{ label, value } in modeOptions" :key="value" :value="value">
              {{ label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="屏蔽方向">
          <a-select v-model:value="direction">
            <a-select-option :key="1" :value="1">{{ `屏蔽${directionLabel1}` }}</a-select-option>
            <a-select-option :key="2" :value="2">{{ `屏蔽${directionLabel2}` }} </a-select-option>
          </a-select>
        </a-form-item>
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneCompareProps, sceneCompareEmits } from './types'
import { useSceneCompare } from './use-scene-compare'

defineOptions({
  name: 'Mapgis3dSceneCompare'
})

const props = defineProps(sceneCompareProps)
const emit = defineEmits(sceneCompareEmits)

const ns = useNamespace('3d-scene-compare')

const layerSelectRef = ref()

const {
  checkedLayerIds,
  useCompare,
  mode,
  modeOptions,
  direction,
  layerTypes,
  sublayerTypes,
  directionLabel1,
  directionLabel2,
  clearState
} = useSceneCompare(props, emit, layerSelectRef)

defineExpose({
  clearState
})
</script>

<style lang="less">
@import './style/index.less';
</style>
