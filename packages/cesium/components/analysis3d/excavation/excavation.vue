<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">模型缓存图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>选择参与开挖分析的模型缓存图层，可通过切换选择模式，选择挖开图层或保留图层</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-tree-select
          v-model:value="checkedLayerIds"
          tree-checkable
          :height="300"
          :tree-data="excavateLayers"
          :max-tag-count="1"
          :max-tag-text-length="6"
          :fieldNames="fieldNames"
          :dropdownMatchSelectWidth="false"
          tree-node-filter-prop="title"
        >
        </a-tree-select>
      </a-form-item>
      <a-form-item label="选择模式">
        <a-select v-model:value="layerSelectMode">
          <a-select-option :value="1">挖开选择图层</a-select-option>
          <a-select-option :value="2">保留选择图层</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="开挖深度">
        <mapgis-ui-input-number-panel
          v-model:value="excavateDepth"
          size="medium"
          :range="[1, 2000]"
          :rangeShow="false"
          :step="1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          addon-after="米"
        />
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">开挖精度</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>开挖采样间隔，值越小，精度越高</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-ui-input-number-panel
          v-model:value="samplePrecision"
          size="medium"
          :range="[1, 100]"
          :rangeShow="false"
          :step="1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          addon-after="米"
        />
      </a-form-item>
      <a-form-item label="模型封边">
        <a-switch v-model:checked="useModelFill" size="small" />
      </a-form-item>
      <mapgis-ui-switch-panel
        label="纹理设置"
        layout="horizontal"
        :labelCol="{ span: 9 }"
        :wrapperCol="{ span: 16 }"
        tooltip="支持设置地形和模型的封边纹理"
        size="small"
      >
        <a-form-item label="地形底面纹理">
          <a-select v-model:value="selectTerrainGround">
            <a-select-option v-for="(option, index) in terrainGroundFillImages" :key="index" :value="option.value">
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="地形剖面纹理">
          <a-select v-model:value="selectTerrainWall">
            <a-select-option v-for="(option, index) in terrainWallFillImages" :key="index" :value="option.value">
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="模型剖面纹理">
          <a-select v-model:value="selectModelWall">
            <a-select-option v-for="(option, index) in modelFillImages" :key="index" :value="option.value">
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </mapgis-ui-switch-panel>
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
import { excavationProps, excavationEmits } from './types'
import { useExcavation } from './use-excavation'

defineOptions({
  name: 'Mapgis3dExcavation'
})

const props = defineProps(excavationProps)
const emit = defineEmits(excavationEmits)

const ns = useNamespace('3d-excavation')

const {
  checkedLayerIds,
  layerSelectMode,
  excavateDepth,
  samplePrecision,
  useModelFill,
  terrainWallFillImages,
  terrainGroundFillImages,
  modelFillImages,
  selectTerrainGround,
  selectTerrainWall,
  selectModelWall,
  maskText,
  maskShow,
  fieldNames,
  maskParentDivElement,
  excavateLayers,
  analysis,
  clearState
} = useExcavation(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
