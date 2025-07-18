<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="观察者位置">
        <a-tooltip :title="observerLocation">
          <a-input v-model:value="observerLocation" placeholder="经度，纬度，高程" disabled />
        </a-tooltip>
      </a-form-item>
      <a-form-item label="线宽度">
        <a-input-number v-model:value="lineWidth" :min="1" :max="10" :step="1" />
      </a-form-item>
      <a-form-item label="天际线颜色">
        <mapgis-ui-color-picker v-model:color="skylineColor" :showColorText="false" />
      </a-form-item>
      <a-form-item label="二维显示">
        <a-checkbox v-model:checked="show2d" />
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
import { skylineProps, skylineEmits } from './types'
import { useSkyline } from './use-skyline'

defineOptions({
  name: 'Mapgis3dSkyline'
})

const props = defineProps(skylineProps)
const emit = defineEmits(skylineEmits)

const ns = useNamespace('3d-skyline')

const {
  observerLocation,
  lineWidth,
  skylineColor,
  show2d,
  maskShow,
  maskText,
  maskParentDivElement,
  analysis,
  clearState
} = useSkyline(props, emit)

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
