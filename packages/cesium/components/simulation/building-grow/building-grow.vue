<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">M3D图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>此功能一般用于BIM建筑模型的生长模拟，要求BIM模型数据包含buildingtime字段</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="进度条显示">
        <a-checkbox v-model:checked="showPopup" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" :disabled="isSimulateDisabled" @click="simulate">开始模拟</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { buildingGrowProps, buildingGrowEmits } from './types'
import { useBuildingGrow } from './use-building-grow'

defineOptions({
  name: 'Mapgis3dBuildingGrow'
})

const props = defineProps(buildingGrowProps)
const emit = defineEmits(buildingGrowEmits)

const ns = useNamespace('3d-building-grow')

const layerSelectRef = ref()

const {
  selectLayerId,
  layerTypes,
  sublayerTypes,
  showPopup,
  isSimulateDisabled,
  simulate,
  clearState,
  handleLayerSelectChange
} = useBuildingGrow(props, emit, layerSelectRef)

defineExpose({
  simulate,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/popup.less';
</style>
