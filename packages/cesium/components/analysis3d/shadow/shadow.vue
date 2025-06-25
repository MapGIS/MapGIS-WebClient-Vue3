<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="日期">
        <a-date-picker v-model:value="date" style="width: 100%" :allowClear="false" />
      </a-form-item>
      <a-form-item label="起始时间">
        <a-time-range-picker v-model:value="startEndTime" :allowClear="false" />
      </a-form-item>
      <a-form-item label="时间流逝率">
        <mapgis-ui-input-number-panel
          v-model:value="timeFlowSpeed"
          size="medium"
          :range="[1, 20000]"
          :rangeShow="false"
          :step="1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
      <a-form-item label="底部高程">
        <a-input-number v-model:value="bottomHeight" :min="0" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item label="拉伸高度">
        <a-input-number v-model:value="extrudeHeight" :min="1" :max="200" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item label="间距">
        <a-input-number v-model:value="spacing" :min="1" :max="200" :step="1" addon-after="米" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button type="primary" @click="sunlightEffect">日照效果</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { shadowProps, shadowEmits } from './types'
import { useShadow } from './use-shadow'

defineOptions({
  name: 'Mapgis3dShadow'
})

const props = defineProps(shadowProps)
const emit = defineEmits(shadowEmits)

const ns = useNamespace('3d-shadow')

const {
  timeFlowSpeed,
  bottomHeight,
  extrudeHeight,
  spacing,
  date,
  startEndTime,
  analysis,
  sunlightEffect,
  clearState
} = useShadow(props, emit)

defineExpose({
  analysis,
  sunlightEffect,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
