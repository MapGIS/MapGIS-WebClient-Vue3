<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="限高颜色">
        <mapgis-ui-color-picker v-model:color="limitedColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="限高高度">
        <mapgis-ui-input-number-panel
          v-model:value="height"
          size="medium"
          :range="[1, 1000]"
          :rangeShow="false"
          :step="1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          @change="handleHeightChange"
          addon-after="米"
        />
      </a-form-item>
      <a-form-item label="限高面显示">
        <a-switch v-model:checked="polygonVisible" size="small" />
      </a-form-item>
      <a-form-item v-if="polygonVisible" label="限高面颜色">
        <mapgis-ui-color-picker v-model:color="polygonColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="限高区域">
        <a-select v-model:value="areaType">
          <a-select-option :value="HeightLimitedAreaEnum.Draw">绘制区域</a-select-option>
          <a-select-option :value="HeightLimitedAreaEnum.Input">输入区域</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-show="areaType === HeightLimitedAreaEnum.Draw">
        <template #label>
          <span style="padding-right: 4px">绘制类型</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>选择绘制类型后，再点击分析按钮，通过交互式绘制限高区域来进行分析</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-ui-toolbar :bordered="false">
          <mapgis-ui-toolbar-command-group>
            <mapgis-ui-toolbar-command
              v-for="(item, i) in drawTypes"
              :key="i"
              :title="item.label"
              :icon="item.icon"
              :active="item.label === activeDrawTool.label"
              @click="handleDrawToolClick(item)"
            >
            </mapgis-ui-toolbar-command>
          </mapgis-ui-toolbar-command-group>
        </mapgis-ui-toolbar>
      </a-form-item>
      <a-form-item label="圆心经度" v-show="areaType === HeightLimitedAreaEnum.Input">
        <a-input-number v-model:value="circleData.longitude" :step="1">
          <template #addonBefore>
            <a-tooltip title="经度">
              <mapgis-ui-iconfont type="mapgis-xzhouyidong" />
            </a-tooltip>
          </template>
        </a-input-number>
      </a-form-item>
      <a-form-item label="圆心纬度" v-show="areaType === HeightLimitedAreaEnum.Input">
        <a-input-number v-model:value="circleData.latitude" :step="1">
          <template #addonBefore>
            <a-tooltip title="纬度">
              <mapgis-ui-iconfont type="mapgis-yzhouyidong" />
            </a-tooltip>
          </template>
        </a-input-number>
      </a-form-item>
      <a-form-item label="半径" v-show="areaType === HeightLimitedAreaEnum.Input">
        <a-input-number v-model:value="circleData.radius" :step="1" addon-after="米" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis" :disabled="!isAnalysisEnabled">分析</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelHeightLimitedProps, modelHeightLimitedEmits, HeightLimitedAreaEnum } from './types'
import { useModelHeightLimited } from './use-model-height-limited'

defineOptions({
  name: 'Mapgis3dModelHeightLimited'
})

const props = defineProps(modelHeightLimitedProps)
const emit = defineEmits(modelHeightLimitedEmits)

const ns = useNamespace('3d-model-height-limited')

const {
  limitedColor,
  height,
  polygonColor,
  polygonVisible,
  areaType,
  activeDrawTool,
  circleData,
  drawTypes,
  isAnalysisEnabled,
  handleHeightChange,
  handleDrawToolClick,
  analysis,
  clearState
} = useModelHeightLimited(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
