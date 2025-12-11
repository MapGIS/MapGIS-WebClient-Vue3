<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="模型缓存图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="模型缓存图层" v-else>
        <div v-if="stretchLayerTitlePair" :title="stretchLayerTitlePair.tip" :class="ns.e('layer-name')">
          {{ stretchLayerTitlePair.title }}
        </div>
      </a-form-item>
      <a-form-item label="拉伸系数">
        <mapgis-ui-input-number-panel
          v-model:value="stretchFactor"
          size="medium"
          :range="[1, 1000]"
          :rangeShow="false"
          :step="0.2"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
      <a-form-item label="参考高度">
        <a-input-number v-model:value="stretchReferenceHeight" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item label="纹理拉伸">
        <a-switch v-model:checked="enableModelTextureScale" size="small" />
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelStretchProps, modelStretchEmits } from './types'
import { useModelStretch } from './use-model-stretch'

defineOptions({
  name: 'Mapgis3dModelStretch'
})

const props = defineProps(modelStretchProps)
const emit = defineEmits(modelStretchEmits)

const ns = useNamespace('3d-model-stretch')

const layerSelectRef = ref()

const {
  selectedLayerId,
  stretchFactor,
  stretchReferenceHeight,
  enableModelTextureScale,
  stretchLayerTitlePair,
  layerTypes,
  sublayerTypes,
  showLayerSelect,
  handleLayerSelectChange,
  stretch
} = useModelStretch(props, emit, layerSelectRef)

defineExpose({
  stretch
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
