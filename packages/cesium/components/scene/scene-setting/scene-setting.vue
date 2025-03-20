<template>
  <a-tabs :animated="false" :class="[ns.b()]" default-active-key="basic">
    <a-tab-pane key="basic" tab="基本" :class="ns.e('content')">
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="earth" size="small" label="地球" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="skyAtmosphere" size="small" label="大气渲染" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="shadow" size="small" label="阴影" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="depthTest" size="small" label="深度检测" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="fps" size="small" label="帧率" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="timeline" size="small" label="时间轴" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="compass" size="small" label="罗盘" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="zoom" size="small" label="缩放" />
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="24">
          <mapgis-ui-group-tab title="视图模式">
            <template #handle>
              <a-select v-model:value="viewMode" size="small" style="width: 120px">
                <a-select-option value="3D">3D</a-select-option>
                <a-select-option value="2D">2D</a-select-option>
                <a-select-option value="2.5D">2.5D</a-select-option>
              </a-select>
            </template>
          </mapgis-ui-group-tab>
        </a-col>
      </a-row>
      <mapgis-ui-switch-panel v-model:checked="colorCorrection" size="small" label="颜色校正">
        <mapgis-ui-input-number-panel
          v-model:value="brightness"
          size="small"
          label="亮度"
          :range="[-1, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="contrast"
          size="small"
          label="对比度"
          :range="[0, 2]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="hue"
          size="small"
          label="色调"
          :range="[-1, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="saturation"
          size="small"
          label="饱和度"
          :range="[-1, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="exposure"
          size="small"
          label="曝光度"
          :range="[-1, 1]"
          :step="0.1"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
    </a-tab-pane>
    <a-tab-pane key="camera" tab="相机" :class="ns.e('content')">
      <mapgis-ui-switch-panel
        v-model:checked="adaptiveTransparency"
        size="small"
        label="地表自适应透明"
        tooltip="开启后，当相机高度处于近距离和远距离之间时，地表透明度开始变化"
      >
        <mapgis-ui-input-number-panel
          v-model:value="adaptiveTransparencyParams.distanceNear"
          size="small"
          label="近距离"
          :range="[0, 1000000]"
          :step="100"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="adaptiveTransparencyParams.distanceFar"
          size="small"
          label="远距离"
          :range="[0, 1000000]"
          :step="100"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel v-model:checked="underground" size="small" label="地下模式">
        <mapgis-ui-input-number-panel
          v-model:value="undergroundParams.surfaceTransparency"
          size="small"
          label="地表透明度"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-switch-panel
          v-model:checked="undergroundParams.imageryAlphaIndependent"
          size="small"
          label="影像透明度独立控制"
          :isTitleBold="false"
        />
      </mapgis-ui-switch-panel>
      <mapgis-ui-input-number-panel
        v-model:value="fov"
        size="small"
        label="FOV设置"
        :range="[0, 180]"
        :step="15"
        :rangeShow="false"
        :isLabelBold="true"
      />
    </a-tab-pane>
  </a-tabs>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { sceneSettingProps, sceneSettingEmits } from './types'
import { useSceneSetting } from './use-scene-setting'

defineOptions({
  name: 'Mapgis3dSceneSetting'
})

const props = defineProps(sceneSettingProps)
const emit = defineEmits(sceneSettingEmits)

const ns = useNamespace('3d-scene-setting')

const {
  setSettingConfig,
  getSettingConfig,
  earth,
  skyAtmosphere,
  shadow,
  depthTest,
  fps,
  timeline,
  compass,
  zoom,
  viewMode,
  colorCorrection,
  brightness,
  contrast,
  hue,
  saturation,
  exposure,
  adaptiveTransparency,
  adaptiveTransparencyParams,
  underground,
  undergroundParams,
  fov
} = useSceneSetting(props, emit)

defineExpose({
  setSettingConfig,
  getSettingConfig
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
