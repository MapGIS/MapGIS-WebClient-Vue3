<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="显示模式">
        <a-select v-model:value="mode">
          <a-select-option :value="0">坡度面</a-select-option>
          <a-select-option :value="1">坡向箭头</a-select-option>
          <a-select-option :value="2">坡度面和坡向箭头</a-select-option>
        </a-select>
      </a-form-item>
      <template v-if="mode === 0 || mode === 2">
        <a-form-item :wrapperCol="{ span: 24 }">
          <div style="text-align: left; padding-bottom: 4px">坡度色表</div>
          <mapgis-ui-colors-setting
            v-model:items="slopeColors"
            configLabel="颜色"
            valueLabel="坡向范围"
            :minRangeItemCount="2"
            configColumnWidth="25%"
          />
        </a-form-item>
        <a-form-item label="坡度色渐变">
          <a-switch v-model:checked="gradual" size="small"> </a-switch>
        </a-form-item>
      </template>
      <template v-if="mode === 1 || mode === 2">
        <a-form-item label="箭头密度">
          <mapgis-ui-input-number-panel
            v-model:value="slopeArrowRepeat"
            size="medium"
            :range="[1, 100]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
      </template>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-tooltip placement="top">
        <template #title>
          <span>坡度坡向分析需要带法线地形</span>
        </template>
        <a-button type="primary" @click="analysis">分析</a-button>
      </a-tooltip>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { terrainSlopeProps, terrainSlopeEmits } from './types'
import { useTerrainSlope } from './use-terrain-slope'

defineOptions({
  name: 'Mapgis3dTerrainSlope'
})

const props = defineProps(terrainSlopeProps)
const emit = defineEmits(terrainSlopeEmits)

const ns = useNamespace('3d-terrain-slope')

const { mode, slopeColors, gradual, slopeArrowRepeat, analysis, clearState } = useTerrainSlope(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
