<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form>
      <a-form-item label="拉伸级别">
        <a-row>
          <a-col :span="15">
            <a-slider v-model:value="modelScaleZ" @change="scaleModel(modelScaleZ)" :min="1" :max="20" :step="0.2" />
          </a-col>
          <a-col :span="1"></a-col>
          <a-col :span="8">
            <a-input-number v-model:value="modelScaleZ" @change="scaleModel(modelScaleZ)" :min="1" :max="20" />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="偏移量" style="margin-top: 10px; margin-bottom: 4px">
        <a-input-number
          v-model:value="modelHeightOffset"
          :min="props.minModelHeightOffset"
          :max="props.maxModelHeightOffset"
          :step="0.5"
          addon-after="米"
        />
      </a-form-item>
      <a-form-item label="纹理缩放">
        <a-switch v-model:checked="enableModelTextureScale" />
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelStretchProps, modelStretchEmits } from './types'
import { useModelStretch } from './use-model-stretch'

defineOptions({
  name: 'Mapgis3dModelStretch'
})

const props = defineProps(modelStretchProps)
const emit = defineEmits(modelStretchEmits)

const ns = useNamespace('3d-model-stretch')

const { modelScaleZ, modelHeightOffset, enableModelTextureScale, scaleModel } = useModelStretch(props, emit)

defineExpose({
  scaleModel
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
