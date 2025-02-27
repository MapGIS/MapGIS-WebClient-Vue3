<template>
  <div class="color-pick-panel-preview">
    <div class="control-panel">
      <div class="control-panel-item">
        <div class="control-panel-item-label">大小:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="size" button-style="solid">
            <a-radio-button value="small"> small </a-radio-button>
            <a-radio-button value="default"> default </a-radio-button>
            <a-radio-button value="large"> large </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否显示颜色文本:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="showColorText" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否禁用透明度:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="disableAlpha" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否禁用确认框:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="disableConfirm" />
        </div>
      </div>
    </div>
    <a-divider />
    <mapgis-ui-color-pick-panel
      v-model:color="colorRgba"
      :size="size"
      label="颜色"
      :showColorText="showColorText"
      :disableAlpha="disableAlpha"
      :disableConfirm="disableConfirm"
      :labelCol="10"
      :wrapperCol="14"
    />
    <mapgis-ui-color-pick-panel
      :size="size"
      label="颜色"
      :color="colorRgb"
      :showColorText="showColorText"
      :disableAlpha="disableAlpha"
      :disableConfirm="disableConfirm"
      :labelCol="24"
      :wrapperCol="24"
      @input="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const size = ref('default')
const colorRgba = ref('rgba(255,255,255,1)')
const colorRgb = ref('rgb(255,255,255)')
const showColorText = ref(true)
const disableAlpha = ref(true)
const disableConfirm = ref(true)

function handleChange(color) {
  colorRgb.value = `rgb(${color.rgba.r}, ${color.rgba.g}, ${color.rgba.b})`
}
</script>

<style lang="less" scoped>
.color-pick-panel-preview {
  .control-panel {
    margin-bottom: 16px;
    &-item {
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      &-label {
        width: 30%;
      }
      &-content {
        flex: 1;
      }
    }
  }
}
</style>
