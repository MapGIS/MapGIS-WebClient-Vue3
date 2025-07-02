<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="观察者位置">
        <a-tooltip :title="observerLocation">
          <a-input v-model:value="observerLocation" placeholder="经度，纬度，高程" disabled />
        </a-tooltip>
      </a-form-item>
      <a-form-item label="附加高度">
        <a-input-number v-model:value="additionalHeight" addon-after="米" :min="0" :step="0.1" />
      </a-form-item>
      <a-form-item label="水平视角">
        <a-slider v-model:value="horizontalAngle" :min="0" :max="360" :step="1" />
      </a-form-item>
      <a-form-item label="垂直视角">
        <a-slider v-model:value="verticalAngle" :min="0" :max="360" :step="1" />
      </a-form-item>
      <a-form-item label="方位角">
        <a-slider v-model:value="heading" :min="0" :max="360" :step="1" />
      </a-form-item>
      <a-form-item label="俯仰角">
        <a-slider v-model:value="pitch" :min="0" :max="360" :step="1" />
      </a-form-item>
      <a-form-item label="可视距离">
        <a-input-number v-model:value="radius" :min="0" addon-after="米" />
      </a-form-item>
      <a-form-item label="可视颜色">
        <mapgis-ui-color-picker v-model:color="visibleColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="不可视颜色">
        <mapgis-ui-color-picker v-model:color="invisibleColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="提示线颜色">
        <mapgis-ui-color-picker v-model:color="hintLineColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="提示面颜色">
        <mapgis-ui-color-picker v-model:color="hintSurfaceColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { viewshedProps, viewshedEmits } from './types'
import { useViewshed } from './use-viewshed'

defineOptions({
  name: 'Mapgis3dViewshed'
})

const props = defineProps(viewshedProps)
const emit = defineEmits(viewshedEmits)

const ns = useNamespace('3d-viewshed')

const {
  observerLocation,
  additionalHeight,
  horizontalAngle,
  verticalAngle,
  visibleColor,
  invisibleColor,
  hintLineColor,
  hintSurfaceColor,
  heading,
  pitch,
  radius,
  analysis,
  clearState
} = useViewshed(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
