<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default">
      <a-form-item label="碰撞检测">
        <a-switch
          v-model:checked="enableCollisionDetection"
          size="small"
          @change="roamingParamasChange($event, 'enableCollisionDetection')"
        ></a-switch>
      </a-form-item>
      <a-form-item label="移动步长">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="moveStep"
          addonAfter="米"
          @change="roamingParamasChange($event, 'moveStep')"
        />
      </a-form-item>
      <a-form-item label="旋转步长">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 360]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="rotateStep"
          addonAfter="°"
          @change="roamingParamasChange($event, 'rotateStep', true)"
        />
      </a-form-item>
      <a-form-item label="鼠标灵敏度">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="mouseSensitivity"
          @change="roamingParamasChange($event, 'mouseSensitivity')"
        />
      </a-form-item>
      <a-collapse :bordered="false" ghost v-model:activeKey="collapseActiveKey">
        <a-collapse-panel header="查看操作说明" key="1">
          <a-image :src="roamingSpecificationImage" />
          <mapgis-ui-group-tab title="注意事项："> </mapgis-ui-group-tab>
          <span>鼠标灵敏度设置只在全屏漫游模式下生效</span>
        </a-collapse-panel>
      </a-collapse>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" size="small" @click="onFullscreenRoaming"> 全屏漫游 </a-button>
      <a-button type="primary" size="small" @click="onNonFullscreenRoaming"> 非全屏漫游 </a-button>
      <a-button type="primary" size="small" @click="onStopRoaming"> 停止漫游 </a-button>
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
  moveStep,
  rotateStep,
  mouseSensitivity,
  collapseActiveKey,
  roamingSpecificationImage,
  roamingParamasChange,
  onFullscreenRoaming,
  onNonFullscreenRoaming,
  onStopRoaming,
  clear
} = useSceneFreeRoaming(props, emit)

defineExpose({
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
