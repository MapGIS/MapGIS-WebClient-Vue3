<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-ui-switch-panel
        label="采样设置"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
        tooltip="当采样类型选择模型或场景时，采样速度会变慢；X方向和Y方向数值越大采样点越多，采样耗时越久"
        size="small"
      >
        <a-form-item label="数据类型">
          <a-select v-model:value="dataType">
            <a-select-option :value="0.0">地形</a-select-option>
            <a-select-option :value="1.0">模型</a-select-option>
            <a-select-option :value="2.0">场景</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="X向采样数">
          <a-input-number v-model:value="xPaneNum" :min="1" :step="1" />
        </a-form-item>
        <a-form-item label="Y向采样数">
          <a-input-number v-model:value="yPaneNum" :min="1" :step="1" />
        </a-form-item>
      </mapgis-ui-switch-panel>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">平整高程</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>低于该高度会计算填方体积，高于该高度会计算挖方体积</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-input-number v-model:value="height" addon-after="米" :min="1" :step="1" />
      </a-form-item>
      <a-form-item label="填方颜色">
        <mapgis-ui-color-picker v-model:color="fillColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="挖方颜色">
        <mapgis-ui-color-picker v-model:color="cutColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <mapgis-ui-group-tab title="填挖结果"></mapgis-ui-group-tab>
      <a-form-item label="高程范围">
        <a-input :value="heightRange" readonly addon-after="米" />
      </a-form-item>
      <a-form-item label="表面积">
        <a-input :value="surfaceArea" readonly addon-after="平方米" />
      </a-form-item>
      <a-form-item label="挖体积">
        <a-input :value="cutVolume" readonly addon-after="立方米" />
      </a-form-item>
      <a-form-item label="填体积">
        <a-input :value="fillVolume" readonly addon-after="立方米" />
      </a-form-item>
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
import { terrainEarthworkProps, terrainEarthworkEmits } from './types'
import { useTerrainEarthwork } from './use-terrain-earthwork'

defineOptions({
  name: 'Mapgis3dTerrainEarthwork'
})

const props = defineProps(terrainEarthworkProps)
const emit = defineEmits(terrainEarthworkEmits)

const ns = useNamespace('3d-terrain-earthwork')

const {
  dataType,
  xPaneNum,
  yPaneNum,
  height,
  cutColor,
  fillColor,
  heightRange,
  surfaceArea,
  cutVolume,
  fillVolume,
  refreshEnabled,
  analysis,
  clearState,
  refresh
} = useTerrainEarthwork(props, emit)

defineExpose({
  analysis,
  clearState,
  refresh
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
