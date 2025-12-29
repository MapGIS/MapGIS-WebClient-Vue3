<template>
  <div>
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
              <a-select-option :key="1" :value="1">
                {{ `屏蔽${mode === CompareModeEnum.horizontal ? '上' : '左'}侧` }}
              </a-select-option>
              <a-select-option :key="2" :value="2">
                {{ `屏蔽${mode === CompareModeEnum.horizontal ? '下' : '右'}侧` }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </div>
      </mapgis-ui-setting-form>
    </div>
    <!-- 卷帘组件 -->
    <teleport :to="teleportTo" v-if="useCompare && checkedLayerIds && checkedLayerIds.length">
      <div ref="compareRef" :class="ns.e('container')">
        <mapgis-mapboxgl-web-map :fullExtent="fullExtent" @initialized="handleFirstMapViewLoad" />
        <mapgis-mapboxgl-web-map :fullExtent="fullExtent" @initialized="handleSecondMapViewLoad" />
      </div>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { mapCompareProps, mapCompareEmits, CompareModeEnum } from './types'
import { useMapCompare } from './use-map-compare'

defineOptions({
  name: 'MapgisMapCompare'
})

const props = defineProps(mapCompareProps)
const emit = defineEmits(mapCompareEmits)

const ns = useNamespace('map-compare')

const layerSelectRef = ref()
const compareRef = ref()

const {
  checkedLayerIds,
  useCompare,
  mode,
  modeOptions,
  direction,
  layerTypes,
  sublayerTypes,
  teleportTo,
  fullExtent,
  handleFirstMapViewLoad,
  handleSecondMapViewLoad,
  clearState
} = useMapCompare(props, emit, layerSelectRef, compareRef)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
