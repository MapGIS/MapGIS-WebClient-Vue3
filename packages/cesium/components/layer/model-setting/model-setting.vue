<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="M3D模型" v-if="!layerId">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="['m3d-cache']"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="空间误差">
        <a-input-number
          v-model:value="maximumScreenSpaceError"
          @change="changeMmaximumScreenSpaceError(maximumScreenSpaceError)"
          :step="1"
          :min="1"
        />
      </a-form-item>
      <a-form-item label="内存使用量">
        <a-input-number
          v-model:value="maximumMemoryUsage"
          @change="changeMaximumMemoryUsage(maximumMemoryUsage)"
          :step="1"
          :min="1"
        />
      </a-form-item>
      <a-form-item label="阴影亮度">
        <a-row>
          <a-col :span="15">
            <a-slider
              v-model:value="modelShadowLight"
              @change="changeModelShadowLight(modelShadowLight)"
              :min="0"
              :max="1"
              :step="0.1"
            />
          </a-col>
          <a-col :span="1"></a-col>
          <a-col :span="8">
            <a-input-number
              v-model:value="modelShadowLight"
              @change="changeModelShadowLight(modelShadowLight)"
              :min="0"
              :max="1"
              :step="0.1"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item v-show="props.showPopUp" label="拾取">
        <a-switch size="small" @change="enableModelPopUp" v-model:checked="enableModelPopUpFlag" />
      </a-form-item>
      <a-form-item v-show="props.showModelSwitch" label="多模态切换">
        <a-switch size="small" @change="enableModelSwitch" v-model:checked="enableModelSwitchFlag" />
      </a-form-item>
      <a-form-item label="包围盒">
        <a-switch size="small" @change="enableModelBoundingBox" v-model:checked="enableModelBoundingBoxFlag" />
      </a-form-item>
      <a-form-item label="坐标网格">
        <a-switch size="small" @change="enableModelCoordinateGrid" v-model:checked="enableModelCoordinateGridFlag" />
      </a-form-item>
      <a-form-item label="网格样式" v-show="enableModelCoordinateGridFlag">
        <a-select
          v-model:value="modelCoordinateGridStyle"
          @change="changeModelCoordinateGridStyle(modelCoordinateGridStyle)"
        >
          <a-select-option value="coordinate">坐标轴风格</a-select-option>
          <a-select-option value="grid">棋盘网格风格</a-select-option>
        </a-select>
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelSettingProps, modelSettingEmits } from './types'
import { useModelSetting } from './use-model-setting'

defineOptions({
  name: 'Mapgis3dModelSetting'
})

const props = defineProps(modelSettingProps)
const emit = defineEmits(modelSettingEmits)

const ns = useNamespace('3d-model-setting')

const layerSelectRef = ref()

const {
  selectedLayerId,
  layerId,
  maximumScreenSpaceError,
  maximumMemoryUsage,
  modelShadowLight,
  enableModelPopUpFlag,
  enableModelSwitchFlag,
  enableModelBoundingBoxFlag,
  enableModelCoordinateGridFlag,
  modelCoordinateGridStyle,
  changeMmaximumScreenSpaceError,
  changeMaximumMemoryUsage,
  changeModelShadowLight,
  enableModelPopUp,
  enableModelSwitch,
  enableModelBoundingBox,
  enableModelCoordinateGrid,
  changeModelCoordinateGridStyle,
  handleLayerSelectChange
} = useModelSetting(props, emit, layerSelectRef)

defineExpose({
  changeMmaximumScreenSpaceError,
  changeMaximumMemoryUsage,
  changeModelShadowLight,
  enableModelBoundingBox,
  enableModelCoordinateGrid,
  changeModelCoordinateGridStyle
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
