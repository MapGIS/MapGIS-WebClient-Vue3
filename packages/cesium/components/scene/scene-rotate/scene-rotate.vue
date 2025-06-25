<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="旋转模式">
        <a-select v-model:value="rotateMode">
          <a-select-option :value="1">全球旋转</a-select-option>
          <a-select-option :value="2">绕点旋转</a-select-option>
        </a-select>
      </a-form-item>
      <div v-show="rotateMode === 1">
        <a-form-item label="纬度">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[0, 90]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="latitude"
            addonAfter="°"
          />
        </a-form-item>
        <a-form-item label="高度(米)">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[20000000, 2000000000]"
            :step="1000000"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="height"
          />
        </a-form-item>
        <a-form-item label="旋转周期">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 600]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="rotatePeriod"
            addonAfter="秒"
          />
        </a-form-item>
      </div>
      <div v-show="rotateMode === 2">
        <a-form-item label="环绕周期">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 600]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="rotatePeriod"
            addonAfter="秒"
          />
        </a-form-item>
        <a-form-item label="鼠标拾取中心点坐标" :labelCol="{ span: 14 }">
          <mapgis-ui-iconfont
            :class="[ns.e('operation'), ns.em('operation', 'pick')]"
            @click="pickCenterPointCoordinate"
            type="mapgis-crosshair"
          />
        </a-form-item>
        <a-form-item label="中心点坐标">
          <a-input v-model:value="centerPointCoordinate" placeholder="经度，纬度，高程" disabled />
        </a-form-item>
      </div>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="beginRotate">旋转</a-button>
      <a-button @click="stopRotate">停止</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneRotateProps, sceneRotateEmits } from './types'
import { useSceneRotate } from './use-scene-rotate'

defineOptions({
  name: 'Mapgis3dSceneRotate'
})

const props = defineProps(sceneRotateProps)
const emit = defineEmits(sceneRotateEmits)

const ns = useNamespace('3d-scene-rotate')

const {
  centerPointCoordinate,
  rotateMode,
  latitude,
  height,
  rotatePeriod,
  clearState,
  pickCenterPointCoordinate,
  beginRotate,
  stopRotate
} = useSceneRotate(props, emit)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
