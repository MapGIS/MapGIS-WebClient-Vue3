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
      <a-form-item label="线宽度">
        <a-input-number v-model:value="lineWidth" :min="1" :max="10" :step="1" />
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
    <a-flex :class="ns.e('footer')" justify="space-between" align="center">
      <a-button type="primary" :class="ns.em('footer', 'half')" @click="analysis">通视分析</a-button>
      <a-button type="primary" :class="ns.em('footer', 'half')" @click="omnidirectionalAnalysis">环形通视分析</a-button>
    </a-flex>
    <a-flex :class="ns.e('footer')">
      <a-button :class="ns.em('footer', 'full')" @click="clearState">清除</a-button>
    </a-flex>
    <mapgis-ui-mask :parentDivElement="maskParentDivElement" :loading="maskShow" :text="maskText" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sightlineProps, sightlineEmits } from './types'
import { useSightline } from './use-sightline'

defineOptions({
  name: 'Mapgis3dSightline'
})

const props = defineProps(sightlineProps)
const emit = defineEmits(sightlineEmits)

const ns = useNamespace('3d-sightline')

const {
  observerLocation,
  additionalHeight,
  lineWidth,
  visibleColor,
  invisibleColor,
  hintLineColor,
  hintSurfaceColor,
  maskShow,
  maskText,
  maskParentDivElement,
  analysis,
  omnidirectionalAnalysis,
  clearState
} = useSightline(props, emit)

defineExpose({
  analysis,
  omnidirectionalAnalysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
