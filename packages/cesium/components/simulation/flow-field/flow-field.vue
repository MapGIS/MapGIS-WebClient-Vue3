<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">服务地址</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span> NetCDF文件格式<br />http(s)://{域名}/{数据服务类型}/{数据格式}/{时空标识}.nc </span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-input
          v-model:value="baseUrl"
          placeholder="http(s)://<server>:<port>/<path>/*.nc或其他返回NetCDF 数据的URL"
          :title="baseUrl || 'http(s)://<server>:<port>/<path>/*.nc或其他返回NetCDF 数据的URL'"
        />
      </a-form-item>
      <a-form-item label="最大粒子数">
        <mapgis-ui-input-number-panel
          v-model:value="particlesNumber"
          size="medium"
          :range="[minParticlesNumber, maxParticlesNumber]"
          :step="100"
          :rangeShow="false"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
      <a-form-item label="拖尾透明度">
        <mapgis-ui-input-number-panel
          v-model:value="fadeOpacity"
          size="medium"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
      <a-form-item label="粒子速度">
        <mapgis-ui-input-number-panel
          v-model:value="speedFactor"
          size="medium"
          :range="[0, 1]"
          :step="0.1"
          :rangeShow="false"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
      <a-form-item label="线宽">
        <mapgis-ui-input-number-panel
          v-model:value="lineWidth"
          size="medium"
          :range="[0, 10]"
          :step="1"
          :rangeShow="false"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
        />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="add">添加流场</a-button>
      <a-button @click="clearState">移除流场</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { flowFieldProps, flowFieldEmits } from './types'
import { useFlowField } from './use-flow-field'

defineOptions({
  name: 'Mapgis3dFlowField'
})

const props = defineProps(flowFieldProps)
const emit = defineEmits(flowFieldEmits)

const ns = useNamespace('3d-flow-field')

const {
  baseUrl,
  particlesNumber,
  lineWidth,
  fadeOpacity,
  minParticlesNumber,
  maxParticlesNumber,
  speedFactor,
  add,
  clearState
} = useFlowField(props, emit)

defineExpose({
  add,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
