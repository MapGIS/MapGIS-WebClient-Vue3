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
          <span style="padding-right: 4px">目标图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>开挖后希望观察的图层, 即不会被开挖的图层</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-tree-select
          v-model:value="checkedLayerIds"
          tree-checkable
          :height="300"
          :tree-data="excavateLayers"
          :max-tag-count="2"
          :max-tag-text-length="6"
          :fieldNames="fieldNames"
          :dropdownMatchSelectWidth="false"
          tree-node-filter-prop="title"
        >
        </a-tree-select>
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
        />
      </a-form-item>
      <a-form-item label="生成剖面">
        <a-switch v-model:checked="useModelFill" size="small" />
      </a-form-item>
      <template v-if="useModelFill">
        <a-divider style="margin: 10px 0px" />
        <a-form-item label="剖面设置"> </a-form-item>
        <a-form-item label="剖面采样精度">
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
        <a-form-item label="模型剖面纹理">
          <a-select v-model:value="selectModelWall">
            <a-select-option v-for="(option, index) in modelFillImages" :key="index" :value="option.value">
              {{ option.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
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
      </template>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clear">清除</a-button>
    </mapgis-ui-setting-footer>
    <mapgis-ui-mask parentDivClass="mapgis-web-scene" :loading="maskShow" :text="maskText" />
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
  excavateLayers,
  terrainWallFillImages,
  terrainGroundFillImages,
  modelFillImages,
  selectTerrainGround,
  selectTerrainWall,
  selectModelWall,
  excavateDepth,
  samplePrecision,
  useModelFill,
  checkedLayerIds,
  fieldNames,
  maskText,
  maskShow,
  analysis,
  clear
} = useExcavation(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
