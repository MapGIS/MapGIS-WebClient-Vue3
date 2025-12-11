<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="模型缓存图层">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectLayerIds"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          treeDefaultExpandAll
        />
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">压平到</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>压平到指定高度，绝对海拔高度</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-input-number v-model:value="flattenHeight" :step="1" addon-after="米" />
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">压平方式</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>
                该选项只对模型有效，要素ID压平会对选择范围内的模型要素进行整体压平，顶点压平只会对模型顶点进行压平；
                倾斜摄影只能进行顶点压平
              </span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-select v-model:value="flattenMode">
          <a-select-option value="global">要素ID压平</a-select-option>
          <a-select-option value="vertex">顶点压平</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">地形压平</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>开启后会对地形进行压平</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-switch v-model:checked="isFlattenTerrain" size="small" @change="handleTerrainFlattenChange" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { flattenProps, flattenEmits } from './types'
import { useFlatten } from './use-flatten'

defineOptions({
  name: 'Mapgis3dFlatten'
})

const props = defineProps(flattenProps)
const emit = defineEmits(flattenEmits)

const ns = useNamespace('3d-flatten')

const layerSelectRef = ref()

const {
  flattenHeight,
  flattenMode,
  selectLayerIds,
  isFlattenTerrain,
  layerTypes,
  sublayerTypes,
  handleTerrainFlattenChange,
  analysis,
  clearState
} = useFlatten(props, emit, layerSelectRef)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
