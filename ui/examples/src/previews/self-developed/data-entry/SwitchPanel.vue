<template>
  <div class="switch-panel-preview">
    <div class="control-panel">
      <div class="control-panel-item">
        <div class="control-panel-item-label">大小:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="size" button-style="solid">
            <a-radio-button value="small"> small </a-radio-button>
            <a-radio-button value="default"> default </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否显示标签:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="showLabel" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否有上边距:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="hasTopMargin" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否有下边距:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="hasBottomMargin" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">标题是否加粗:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="isTitleBold" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">表单布局类型(默认插槽是一个表单):</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="layout" button-style="solid">
            <a-radio-button value="horizontal"> horizontal </a-radio-button>
            <a-radio-button value="vertical"> vertical </a-radio-button>
            <a-radio-button value="inline"> inline </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">表单高度自适应(下一次开关时生效):</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="autoHeight" />
        </div>
      </div>
    </div>
    <a-divider />
    <mapgis-ui-switch-panel
      :size="size"
      label="状态"
      :checked="checked"
      :showLabel="showLabel"
      :layout="layout"
      :labelCol="labelCol"
      :wrapperCol="wrapperCol"
      :transparent="transparent"
      :isTitleBold="isTitleBold"
      :hasTopMargin="hasTopMargin"
      :hasBottomMargin="hasBottomMargin"
      @changeChecked="handleChange"
    />

    <mapgis-ui-switch-panel
      v-model:checked="enableModelStretch"
      :size="size"
      label="模型拉伸"
      :showLabel="showLabel"
      :layout="layout"
      :labelCol="labelCol"
      :wrapperCol="wrapperCol"
      :transparent="transparent"
      :isTitleBold="isTitleBold"
      :hasTopMargin="hasTopMargin"
      :hasBottomMargin="hasBottomMargin"
      :colon="true"
      :height="height"
    >
      <mapgis-ui-input-number-panel
        v-model:value="scaleZ"
        size="large"
        :step="0.5"
        :slider="true"
        :range="[1, 20]"
        label="拉伸级别"
        :labelCol="labelCol"
        :wrapperCol="wrapperCol"
      />
      <a-form-item label="偏移量">
        <a-input-number v-model:value="offset" :step="0.5" addon-after="米" />
      </a-form-item>
    </mapgis-ui-switch-panel>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const size = ref('default')
const checked = ref(false)
const showLabel = ref(true)
const layout = ref('vertical')
const labelCol = ref({ span: 10 })
const wrapperCol = ref({ span: 14 })
const transparent = ref(false)
const isTitleBold = ref(true)
const hasTopMargin = ref(false)
const hasBottomMargin = ref(false)
const enableModelStretch = ref(false)
const scaleZ = ref(1)
const offset = ref(-2)
const autoHeight = ref(true)

const height = computed(() => {
  return autoHeight.value ? 'fit-content' : '100px'
})

function handleChange() {}
</script>

<style lang="less" scoped>
.switch-panel-preview {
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
