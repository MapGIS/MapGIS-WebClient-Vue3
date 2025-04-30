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
      <mapgis-ui-switch-panel v-model:checked="statusbar" size="small" label="状态栏" />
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
    <a-tab-pane key="lighting" tab="光照" :class="ns.e('content')">
      <mapgis-ui-switch-panel v-model:checked="lighting" size="small" label="光照">
        <mapgis-ui-group-tab title="光照类型" :isTitleBold="false">
          <template #handle>
            <a-select v-model:value="lightMode" size="small" style="width: 120px">
              <a-select-option value="DAYNIGHT_SHADING">太阳光照</a-select-option>
              <a-select-option value="VERTEX_LIGHTING">顶点光照</a-select-option>
            </a-select>
          </template>
        </mapgis-ui-group-tab>
        <mapgis-ui-group-tab title="光照颜色" :isTitleBold="false">
          <template #handle>
            <mapgis-ui-color-pick-panel
              v-model:color="lightColor"
              size="small"
              :disableAlpha="false"
              :showColorText="false"
              style="min-width: 120px; width: 120px"
              :labelCol="0"
              :wrapperCol="24"
            />
          </template>
        </mapgis-ui-group-tab>
      </mapgis-ui-switch-panel>
      <mapgis-ui-input-number-panel
        v-model:value="lightIntensity"
        size="small"
        label="光照强度"
        tooltip="调节场景中光源的强度，值越大光线越强。此设置影响所有物体的受光亮度（范围0–5）"
        :range="[0, 5]"
        :step="0.1"
        :isLabelBold="true"
        :rangeShow="false"
      />
    </a-tab-pane>
    <a-tab-pane key="weather" tab="天气" :class="ns.e('content')">
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="sun" size="small" label="太阳" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="moon" size="small" label="月亮" />
        </a-col>
      </a-row>
      <mapgis-ui-switch-panel v-model:checked="skyBox" size="small" label="天空盒" />
      <mapgis-ui-switch-panel v-model:checked="cloud" size="small" label="云层">
        <mapgis-ui-input-number-panel
          v-model:value="cloudParams.speed"
          size="small"
          label="秒/周期"
          :range="[1, 10]"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel v-model:checked="rain" size="small" label="雨">
        <mapgis-ui-input-number-panel
          v-model:value="rainParams.speed"
          size="small"
          label="雨丝速度"
          :range="[1, 20]"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="rainParams.alpha"
          size="small"
          label="透明度"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="rainParams.angle"
          size="small"
          label="倾斜角度"
          :range="[-30, 30]"
          :step="5"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="rainParams.rainLength"
          size="small"
          label="雨丝附加长度"
          :range="[1, 10]"
          :step="1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="rainParams.factor"
          size="small"
          label="场景混合度"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel v-model:checked="snow" size="small" label="雪">
        <mapgis-ui-input-number-panel
          v-model:value="snowParams.scale"
          size="small"
          label="雪粒大小"
          :range="[1, 10]"
          :step="1"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="snowParams.size"
          size="small"
          label="雪密度"
          :range="[1, 10]"
          :step="1"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel v-model:checked="fog" size="small" label="雾">
        <mapgis-ui-input-number-panel
          v-model:value="fogParams.alpha"
          size="small"
          label="雾透明度"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
        />
        <mapgis-ui-group-tab title="雾颜色" :isTitleBold="false">
          <template #handle>
            <mapgis-ui-color-pick-panel
              v-model:color="fogParams.fogcolor"
              size="small"
              :disableAlpha="false"
              :showColorText="false"
              style="min-width: 120px; width: 120px"
              :labelCol="0"
              :wrapperCol="24"
            />
          </template>
        </mapgis-ui-group-tab>
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel v-model:checked="fogEffect" size="small" label="雾化效果">
        <mapgis-ui-input-number-panel
          v-model:value="fogEffectParams.density"
          size="small"
          label="密度"
          :range="[0, 0.01]"
          :step="0.0001"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
    </a-tab-pane>
    <a-tab-pane key="effect" tab="特效" :class="ns.e('content')">
      <a-row>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="blackAndWhite" size="small" label="黑白照片" />
        </a-col>
        <a-col :span="12">
          <mapgis-ui-switch-panel v-model:checked="nightVision" size="small" label="夜视效果" />
        </a-col>
      </a-row>
      <mapgis-ui-switch-panel v-model:checked="bloom" size="small" label="场景泛光">
        <mapgis-ui-input-number-panel
          v-model:value="bloomBrightness"
          size="small"
          label="亮度"
          :range="[-0.6, 0.2]"
          :step="0.05"
          :rangeShow="false"
        />
        <mapgis-ui-input-number-panel
          v-model:value="bloomContrast"
          size="small"
          label="对比度"
          :range="[-255, 255]"
          :step="10"
          :rangeShow="false"
        />
      </mapgis-ui-switch-panel>
    </a-tab-pane>
  </a-tabs>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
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
  statusbar,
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
  fov,
  lighting,
  lightMode,
  lightColor,
  lightIntensity,
  sun,
  moon,
  skyBox,
  cloud,
  cloudParams,
  rain,
  rainParams,
  snow,
  snowParams,
  fog,
  fogParams,
  fogEffect,
  fogEffectParams,
  blackAndWhite,
  nightVision,
  bloom,
  bloomBrightness,
  bloomContrast
} = useSceneSetting(props, emit)

defineExpose({
  setSettingConfig,
  getSettingConfig
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
