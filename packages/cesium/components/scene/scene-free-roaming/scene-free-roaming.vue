<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="碰撞检测">
        <a-switch
          v-model:checked="enableCollisionDetection"
          size="small"
          @change="handleRoamingParameterChange('enableCollisionDetection', $event)"
        >
        </a-switch>
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 4px">鼠标灵敏度</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>数值越大，灵敏度越高，鼠标灵敏度只在全屏漫游模式下生效</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[1, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="mouseSensitivity"
          @change="handleRoamingParameterChange($event, 'mouseSensitivity')"
        />
      </a-form-item>
      <mapgis-ui-switch-panel
        label="移动设置"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
        size="small"
      >
        <a-form-item>
          <template #label>
            <span style="padding-right: 4px">步长模式</span>
            <a-tooltip placement="topLeft">
              <template #title>
                <span>动态步长模式开启后将根据视角距离地面高度动态计算移动步长</span>
              </template>
              <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
            </a-tooltip>
          </template>
          <a-select v-model:value="moveStepMode">
            <a-select-option value="dynamic">动态步长</a-select-option>
            <a-select-option value="static">固定步长</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="移动步长" v-if="moveStepMode === 'static'">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 100]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            :step="1"
            v-model:value="moveStep"
            addonAfter="米"
            @change="handleRoamingParameterChange('moveStep', $event)"
          />
        </a-form-item>
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel
        label="旋转设置"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
        size="small"
      >
        <a-form-item label="旋转步长">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[0, 360]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            :step="1"
            v-model:value="rotateStep"
            addonAfter="度"
            @change="handleRoamingParameterChange('rotateStep', $event, true)"
          />
        </a-form-item>
      </mapgis-ui-switch-panel>
      <mapgis-ui-switch-panel
        checked
        label="操作说明"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
        size="small"
      >
        <a-image :src="roamingSpecificationImage" />
      </mapgis-ui-switch-panel>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="handleRoaming"> 漫游 </a-button>
      <a-button type="primary" @click="handleFullscreenRoaming"> 全屏漫游 </a-button>
      <a-button type="primary" @click="handleStopRoaming"> 停止 </a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneFreeRoamingProps, sceneFreeRoamingEmits } from './types'
import { useSceneFreeRoaming } from './use-scene-free-roaming'

defineOptions({
  name: 'Mapgis3dSceneFreeRoaming'
})

const props = defineProps(sceneFreeRoamingProps)
const emit = defineEmits(sceneFreeRoamingEmits)

const ns = useNamespace('3d-scene-free-roaming')

const {
  enableCollisionDetection,
  moveStepMode,
  moveStep,
  rotateStep,
  mouseSensitivity,
  roamingSpecificationImage,
  handleRoamingParameterChange,
  handleFullscreenRoaming,
  handleRoaming,
  handleStopRoaming,
  clearState
} = useSceneFreeRoaming(props, emit)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
