<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="showLayerSelect">
        <template #label>
          <span style="padding-right: 3px">模型缓存图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>当前功能目前仅支持M3D 1.0、M3D 2.0、3D Tiles 格式</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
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
        <div v-if="settingLayerTitlePair" :title="settingLayerTitlePair.tip" :class="ns.e('layer-name')">
          {{ settingLayerTitlePair.title }}
        </div>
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
          addonAfter="MB"
        />
      </a-form-item>
      <a-form-item label="阴影亮度">
        <mapgis-ui-input-number-panel
          v-model:value="modelShadowLight"
          size="medium"
          :range="[0, 1]"
          :rangeShow="false"
          :step="0.1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          @change="changeModelShadowLight(modelShadowLight)"
        />
      </a-form-item>
      <a-form-item v-show="props.showPopup" label="拾取">
        <a-switch size="small" @change="enableModelPopup" v-model:checked="enableModelPopupFlag" />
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
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">PBR光照</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>PBR光照功能依赖模型材质和法向量，需要模型自身支持才能生效</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-switch size="small" @change="enablePbrLightingSwitch" v-model:checked="enablePbrLightingFlag" />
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
  maximumScreenSpaceError,
  maximumMemoryUsage,
  modelShadowLight,
  enableModelPopupFlag,
  enableModelSwitchFlag,
  enableModelBoundingBoxFlag,
  enableModelCoordinateGridFlag,
  enablePbrLightingFlag,
  modelCoordinateGridStyle,
  settingLayerTitlePair,
  showLayerSelect,
  layerTypes,
  sublayerTypes,
  handleLayerSelectChange,
  changeMmaximumScreenSpaceError,
  changeMaximumMemoryUsage,
  changeModelShadowLight,
  enableModelPopup,
  enableModelSwitch,
  enableModelBoundingBox,
  enableModelCoordinateGrid,
  enablePbrLightingSwitch,
  changeModelCoordinateGridStyle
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
