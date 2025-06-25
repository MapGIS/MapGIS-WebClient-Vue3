<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="最小高程">
        <a-input-number v-model:value="minHeight" addon-after="米" :min="1" :step="1" />
      </a-form-item>
      <a-form-item label="最大高程">
        <a-input-number v-model:value="maxHeight" addon-after="米" :min="1" :step="1" />
      </a-form-item>
      <a-form-item label="淹没速度">
        <a-input-number v-model:value="floodSpeed" addon-after="米/秒" :min="1" :step="10" />
      </a-form-item>
      <a-form-item label="水面颜色">
        <mapgis-ui-color-picker v-model:color="waterColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="显示绘制面">
        <a-switch v-model:checked="polygonVisible" size="small" />
      </a-form-item>
      <mapgis-ui-group-tab title="淹没进度" v-show="progressVisible"></mapgis-ui-group-tab>
      <a-form-item label="当前高程" v-show="progressVisible">
        <a-input :value="currentHeight" readonly addon-after="米" />
      </a-form-item>
      <a-flex :class="ns.e('progress')" v-show="progressVisible">
        <a-slider
          :min="minHeight"
          :max="maxHeight"
          v-model:value="currentHeight"
          :marks="heightMarks"
          :class="ns.em('progress', 'slider')"
        >
        </a-slider>
        <mapgis-ui-iconfont
          :class="ns.em('progress', 'action')"
          :type="isPaused ? 'mapgis-play-circle' : 'mapgis-pause-circle'"
          @click="continueStartOrPause"
        >
        </mapgis-ui-iconfont>
      </a-flex>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button type="primary" @click="refresh" :disabled="!refreshEnabled">重新计算</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { terrainInundationProps, terrainInundationEmits } from './types'
import { useTerrainInundation } from './use-terrain-inundation'

defineOptions({
  name: 'Mapgis3dTerrainInundation'
})

const props = defineProps(terrainInundationProps)
const emit = defineEmits(terrainInundationEmits)

const ns = useNamespace('3d-terrain-inundation')

const {
  minHeight,
  maxHeight,
  floodSpeed,
  waterColor,
  polygonVisible,
  refreshEnabled,
  progressVisible,
  currentHeight,
  heightMarks,
  isPaused,
  analysis,
  clearState,
  refresh,
  continueStartOrPause
} = useTerrainInundation(props, emit)

defineExpose({
  analysis,
  clearState,
  refresh
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
