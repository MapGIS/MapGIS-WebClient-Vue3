<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="数据类型">
        <a-select v-model:value="dataType">
          <a-select-option :value="0">地形</a-select-option>
          <a-select-option :value="1">地形和模型</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="剖切线颜色">
        <mapgis-ui-color-picker v-model:color="polylineGroundColor" disableAlpha :showColorText="false" />
      </a-form-item>
      <a-form-item label="采样精度">
        <a-input-number v-model:value="samplePrecision" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item label="高精度采样">
        <a-switch v-model:checked="sampleSceneMostDetail" size="small" />
      </a-form-item>
      <a-form-item label="垂直剖面显示" :labelCol="{ span: 9 }">
        <a-switch v-model:checked="showPolygon" size="small" />
      </a-form-item>
      <a-form-item v-if="showPolygon" label="剖面高度">
        <a-input-number v-model:value="polygonHeight" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item v-if="showPolygon" label="剖面颜色">
        <mapgis-ui-color-picker v-model:color="polygonColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item v-if="showPolygon" label="交互线颜色">
        <mapgis-ui-color-picker v-model:color="interactivePolylineColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item v-else label="交互点颜色">
        <mapgis-ui-color-picker v-model:color="interactivePointColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
    <mapgis-ui-mask :parentDivElement="maskParentDivElement" :loading="maskShow" :text="maskText" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { elevationProfileProps, elevationProfileEmits } from './types'
import { useElevationProfile } from './use-elevation-profile'

defineOptions({
  name: 'Mapgis3dElevationProfile'
})

const props = defineProps(elevationProfileProps)
const emit = defineEmits(elevationProfileEmits)

const ns = useNamespace('3d-elevation-profile')

const {
  dataType,
  polylineGroundColor,
  samplePrecision,
  sampleSceneMostDetail,
  showPolygon,
  polygonColor,
  interactivePolylineColor,
  interactivePointColor,
  polygonHeight,
  maskShow,
  maskText,
  maskParentDivElement,
  analysis,
  clearState
} = useElevationProfile(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/chart.less';
</style>
