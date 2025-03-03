<template>
  <div class="group-tab-preview">
    <div class="control-panel">
      <div class="control-panel-item">
        <div class="control-panel-item-label">大小:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="size" button-style="solid">
            <a-radio-button value="mini"> mini </a-radio-button>
            <a-radio-button value="small"> small </a-radio-button>
            <a-radio-button value="default"> default </a-radio-button>
            <a-radio-button value="large"> large </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否有背景:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="background" />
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
        <div class="control-panel-item-label">是否有左边距:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="hasLeftMargin" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否有右边距:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="hasRightMargin" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">标题是否加粗:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="isTitleBold" />
        </div>
      </div>
    </div>
    <mapgis-ui-group-tab
      title="标题文字"
      :background="background"
      :size="size"
      :hasTopMargin="hasTopMargin"
      :hasBottomMargin="hasBottomMargin"
      :hasLeftMargin="hasLeftMargin"
      :hasRightMargin="hasRightMargin"
      :isTitleBold="isTitleBold"
    >
      <template #front>
        <MenuOutlined />
      </template>
      <template #tip>
        <a-tooltip placement="top">
          <template #title>
            <span>提示内容</span>
          </template>
          <InfoCircleOutlined />
        </a-tooltip>
      </template>
      <template #handle>
        <mapgis-ui-toolbar :bordered="false">
          <mapgis-ui-toolbar-command title="更多">
            <template #icon>
              <MoreOutlined></MoreOutlined>
            </template>
          </mapgis-ui-toolbar-command>
        </mapgis-ui-toolbar>
      </template>
    </mapgis-ui-group-tab>
    <br />
    <mapgis-ui-group-tab
      :tip="info"
      :background="background"
      :size="size"
      :hasTopMargin="hasTopMargin"
      :hasBottomMargin="hasBottomMargin"
      :hasLeftMargin="hasLeftMargin"
      :hasRightMargin="hasRightMargin"
      :isTitleBold="isTitleBold"
    >
      <template #title> 插槽自定义标题 </template>
      <template #handle>
        <a-pagination size="small" :total="50" />
      </template>
    </mapgis-ui-group-tab>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { MenuOutlined, InfoCircleOutlined, MoreOutlined } from '@ant-design/icons-vue'

const info = ref('提示内容')
const background = ref(true)
const size = ref('default')
const hasTopMargin = ref(true)
const hasBottomMargin = ref(true)
const hasLeftMargin = ref(true)
const hasRightMargin = ref(true)
const isTitleBold = ref(true)
</script>

<style lang="less" scoped>
.group-tab-preview {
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
