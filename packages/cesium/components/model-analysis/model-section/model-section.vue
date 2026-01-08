<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">模型缓存图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>
                当前功能目前支持M3D 2.0及以上版本格式、3D Tiles1.0和3D Tiles 1.1版本格式；
                要求模型缓存中每个图元(Primitive)都是封闭的几何体，且构成该几何体的面的法线指向一致;
                暂不支持带有纹理的模型
              </span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="checkedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :filterLayerCallBack="filterLayerCallBack"
          :multiple="false"
          treeDefaultExpandAll
        />
      </a-form-item>
      <a-form-item label="剖面方向">
        <a-select v-model:value="sectionDirection">
          <a-select-option :value="SectionDirectionEnum.Vertical">纵向</a-select-option>
          <a-select-option :value="SectionDirectionEnum.Horizontal">横向</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item :label="sectionDescription">
        <a-input-number v-model:value="sectionSize" :min="0" :step="1" addon-after="米" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" :disabled="isAnalysisDisabled" @click="analysis">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelSectionProps, modelSectionEmits, SectionDirectionEnum } from './types'
import { useModelSection } from './use-model-section'

defineOptions({
  name: 'Mapgis3dModelSection'
})

const props = defineProps(modelSectionProps)
const emit = defineEmits(modelSectionEmits)

const ns = useNamespace('3d-model-section')

const layerSelectRef = ref()

const {
  sectionDirection,
  sectionSize,
  sectionDescription,
  checkedLayerId,
  isAnalysisDisabled,
  layerTypes,
  sublayerTypes,
  filterLayerCallBack,
  updateLayers,
  analysis,
  clearState
} = useModelSection(props, emit, layerSelectRef)

defineExpose({
  updateLayers,
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
