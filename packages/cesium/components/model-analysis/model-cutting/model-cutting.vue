<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="模型缓存图层">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="checkedLayerIds"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
        />
      </a-form-item>
      <a-form-item label="剖切方式">
        <a-select v-model:value="cuttingType" @change="handleCuttingTypeChange">
          <a-select-option v-for="option in cuttingTypeOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <mapgis-ui-group-tab title="剖切方向" :isTitleBold="false">
        <template #handle>
          <a-checkbox v-model:checked="isReverse"> 逆向 </a-checkbox>
        </template>
      </mapgis-ui-group-tab>
      <template v-if="cuttingType === CuttingTypeEnum.Axis">
        <a-form-item label="坐标轴">
          <a-select v-model:value="axis">
            <a-select-option value="X"> X轴</a-select-option>
            <a-select-option value="Y"> Y轴</a-select-option>
            <a-select-option value="Z"> Z轴</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="动画时间">
          <a-input-number v-model:value="animateTime" :step="1" addon-after="秒" />
        </a-form-item>
        <a-form-item label="剖切距离">
          <mapgis-ui-input-number-panel
            v-model:value="distance"
            size="medium"
            :range="[min, max]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
      </template>
      <template v-if="cuttingType === CuttingTypeEnum.Polygon">
        <a-form-item label="最小高程">
          <mapgis-ui-input-number-panel
            v-model:value="minCutting"
            size="medium"
            :range="[minHeight, maxHeight]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
        <a-form-item label="最大高程">
          <mapgis-ui-input-number-panel
            v-model:value="maxCutting"
            size="medium"
            :range="[minCutting, maxHeight]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
          />
        </a-form-item>
      </template>
      <a-form-item label="显示辅助面">
        <a-switch v-model:checked="showCuttingPlane" size="small" />
      </a-form-item>
      <a-form-item v-if="showCuttingPlane" label="辅助面颜色">
        <mapgis-ui-color-picker v-model:color="cuttingColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" :disabled="isAnalysisDisabled" @click="analysis">分析</a-button>
      <a-button
        v-if="cuttingType === CuttingTypeEnum.Axis"
        type="primary"
        :disabled="isAnalysisDisabled"
        @click="dynamicAnalysis"
      >
        动态效果
      </a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
    <mapgis-ui-mask :parentDivElement="maskParentDivElement" :loading="maskShow" :text="maskText" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelCuttingProps, modelCuttingEmits, CuttingTypeEnum } from './types'
import { useModelCutting } from './use-model-cutting'

defineOptions({
  name: 'Mapgis3dModelCutting'
})
const props = defineProps(modelCuttingProps)
const emit = defineEmits(modelCuttingEmits)

const ns = useNamespace('3d-model-cutting')

const layerSelectRef = ref()

const {
  checkedLayerIds,
  axis,
  animateTime,
  distance,
  min,
  max,
  showCuttingPlane,
  cuttingColor,
  isReverse,
  minHeight,
  maxHeight,
  minCutting,
  maxCutting,
  layerTypes,
  sublayerTypes,
  cuttingTypeOptions,
  cuttingType,
  maskShow,
  maskText,
  maskParentDivElement,
  isAnalysisDisabled,
  handleCuttingTypeChange,
  updateLayers,
  analysis,
  dynamicAnalysis,
  clearState
} = useModelCutting(props, emit, layerSelectRef)

defineExpose({
  updateLayers,
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
