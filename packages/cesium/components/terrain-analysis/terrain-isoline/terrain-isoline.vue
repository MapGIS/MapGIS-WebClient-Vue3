<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="显示模式">
        <a-select v-model:value="mode">
          <a-select-option :value="0">等高线</a-select-option>
          <a-select-option :value="1">等高面</a-select-option>
          <a-select-option :value="2">等高线和面</a-select-option>
        </a-select>
      </a-form-item>
      <template v-if="mode === 0 || mode === 2">
        <a-form-item label="等高线间距">
          <a-input-number v-model:value="contourInterval" addon-after="米" :min="0" :step="1" />
        </a-form-item>
        <a-form-item label="等高线颜色">
          <mapgis-ui-color-picker v-model:color="contourColor" :disableAlpha="false" :showColorText="false" />
        </a-form-item>
        <a-form-item label="等高线宽度">
          <mapgis-ui-input-number-panel
            v-model:value="contourWidth"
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
      <template v-if="mode === 1 || mode === 2">
        <a-form-item label="面透明度">
          <mapgis-ui-input-number-panel
            v-model:value="surfaceAlpha"
            size="medium"
            :range="[0.0, 1.0]"
            :rangeShow="false"
            :step="0.1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
        <a-form-item :wrapperCol="{ span: 24 }">
          <div style="text-align: left; padding-bottom: 4px">面高程色表</div>
          <mapgis-ui-colors-setting
            v-model:items="heightColors"
            configLabel="颜色"
            valueLabel="高程范围"
            :minRangeItemCount="2"
            configColumnWidth="25%"
          />
        </a-form-item>
      </template>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { terrainIsolineProps, terrainIsolineEmits } from './types'
import { useTerrainIsoline } from './use-terrain-isoline'

defineOptions({
  name: 'Mapgis3dTerrainIsoline'
})

const props = defineProps(terrainIsolineProps)
const emit = defineEmits(terrainIsolineEmits)

const ns = useNamespace('3d-terrain-isoline')

const { mode, contourInterval, contourWidth, contourColor, surfaceAlpha, heightColors, analysis, clearState } =
  useTerrainIsoline(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
