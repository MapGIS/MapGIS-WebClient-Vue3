<template>
  <div class="control-panel">
    <div class="control-panel-item">
      <div class="control-panel-item-label">大小:</div>
      <div class="control-panel-item-content">
        <a-radio-group v-model:value="size" button-style="solid">
          <a-radio-button value="small"> small </a-radio-button>
          <a-radio-button value="medium"> medium </a-radio-button>
          <a-radio-button value="large"> large </a-radio-button>
        </a-radio-group>
      </div>
    </div>
    <div class="control-panel-item">
      <div class="control-panel-item-label">是否显示范围:</div>
      <div class="control-panel-item-content">
        <a-switch v-model:checked="rangeShow" />
      </div>
    </div>
    <div class="control-panel-item">
      <div class="control-panel-item-label">是否显示滑动条:</div>
      <div class="control-panel-item-content">
        <a-switch v-model:checked="slider" />
      </div>
    </div>
    <div class="control-panel-item">
      <div class="control-panel-item-label">是否禁用(输入框):</div>
      <div class="control-panel-item-content">
        <a-switch v-model:checked="disabled" />
      </div>
    </div>
  </div>
  <a-divider />
  <mapgis-ui-input-number-panel
    v-model:value="value"
    :size="size"
    label="标题"
    :tooltip="tooltip"
    :range="range"
    :rangeShow="rangeShow"
    :step="step"
    :slider="slider"
    :disabled="disabled"
    :labelCol="labelCol"
    :wrapperCol="wrapperCol"
    addonAfter="个"
  >
    <template #addonBefore>
      <SettingOutlined />
    </template>
  </mapgis-ui-input-number-panel>
  <mapgis-ui-input-number-panel
    v-model:value="value"
    :size="size"
    label="标题"
    :tooltip="tooltip"
    :range="range"
    :rangeShow="rangeShow"
    :step="step"
    :slider="slider"
    :disabled="disabled"
    :labelCol="labelCol"
    :wrapperCol="wrapperCol"
  >
  </mapgis-ui-input-number-panel>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SettingOutlined } from '@ant-design/icons-vue'

const size = ref('large')
const tooltip = ref('提示内容')
const value = ref(0)
const range = ref([-0.6, 0.2])
const rangeShow = ref(true)
const step = ref(0.05)
const slider = ref(true)
const labelCol = ref({ span: 10 })
const wrapperCol = ref({ span: 14 })
const disabled = ref(false)
</script>
