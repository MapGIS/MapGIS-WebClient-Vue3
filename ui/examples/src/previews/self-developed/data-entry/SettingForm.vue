<template>
  <div class="setting-form-preview">
    <div class="control-panel">
      <div class="control-panel-item">
        <div class="control-panel-item-label">布局类型:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="layout" button-style="solid">
            <a-radio-button value="horizontal"> horizontal </a-radio-button>
            <a-radio-button value="vertical"> vertical </a-radio-button>
            <a-radio-button value="inline"> inline </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">紧凑:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="compact" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">大小:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="size" button-style="solid">
            <a-radio-button value="default"> default </a-radio-button>
            <a-radio-button value="mini"> mini </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">表单项布局(栅格或固定):</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="itemLayout" button-style="solid">
            <a-radio-button value="grid"> grid </a-radio-button>
            <a-radio-button value="fixed"> fixed </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">最后一个表单项是否没有底部的外边距:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="noLastMarginBottom" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">标签对齐方向:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="labelAlign" button-style="solid">
            <a-radio-button value="left"> left </a-radio-button>
            <a-radio-button value="right"> right </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">内容对齐方向:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="wrapperAlign" button-style="solid">
            <a-radio-button value="left"> left </a-radio-button>
            <a-radio-button value="right"> right </a-radio-button>
          </a-radio-group>
        </div>
      </div>
    </div>
    <a-divider />
    <mapgis-ui-setting-form
      :layout="layout"
      :compact="compact"
      :size="size"
      :itemLayout="itemLayout"
      :noLastMarginBottom="noLastMarginBottom"
      :labelAlign="labelAlign"
      :wrapperAlign="wrapperAlign"
    >
      <a-form-item label="圆心" style="text-align: center">
        <a-row :gutter="8">
          <a-col :span="12">
            <a-input-number v-model:value="circleCenter.longitude" allow-clear>
              <template #addonBefore>
                <a-tooltip :title="inputDefaultVal1">
                  <mapgis-ui-iconfont type="mapgis-xzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="12">
            <a-input-number v-model:value="circleCenter.latitude" allow-clear>
              <template #addonBefore>
                <a-tooltip :title="inputDefaultVal2">
                  <mapgis-ui-iconfont type="mapgis-yzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="半径">
        <a-input-number v-model:value="radius" :min="0" addon-after="米" />
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer>
      <a-button type="primary" @click="handleStartHeightAnalysis"> 分析 </a-button>
      <a-button @click="handleDeleteAnalysis">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const layout = ref('horizontal')
const compact = ref(true)
const size = ref('mini')
const itemLayout = ref('fixed')
const noLastMarginBottom = ref(false)
const labelAlign = ref('left')
const wrapperAlign = ref('right')
const inputDefaultVal1 = ref('经度')
const inputDefaultVal2 = ref('纬度')
const circleCenter = ref({
  longitude: '',
  latitude: ''
})
const radius = ref(0)

function handleStartHeightAnalysis() {}
function handleDeleteAnalysis() {}
</script>

<style lang="less" scoped>
.setting-form-preview {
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
