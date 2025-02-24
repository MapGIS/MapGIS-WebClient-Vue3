<template>
  <div class="row-flex-preview">
    <a-divider orientation="left">简单示例</a-divider>
    <mapgis-ui-row-flex label="Radio 单选框" :label-width="120">
      <a-radio-group v-model:value="value1" button-style="solid">
        <a-radio-button value="a"> Hangzhou </a-radio-button>
        <a-radio-button value="b"> Shanghai </a-radio-button>
        <a-radio-button value="c"> Beijing </a-radio-button>
        <a-radio-button value="d"> Chengdu </a-radio-button>
      </a-radio-group>
    </mapgis-ui-row-flex>
    <a-divider orientation="left">高级示例</a-divider>
    <div class="control-panel">
      <div class="control-panel-item">
        <div class="control-panel-item-label">布局类型:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="type" button-style="solid">
            <a-radio-button value="horizontal"> horizontal </a-radio-button>
            <a-radio-button value="vertical"> vertical </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">垂直对齐方式，只对水平布局有效:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="align" button-style="solid">
            <a-radio-button value="top"> top </a-radio-button>
            <a-radio-button value="middle"> middle </a-radio-button>
            <a-radio-button value="bottom"> bottom </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">水平排列方式，只对水平布局有效，并且只有关闭栅格才有效:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="justify" button-style="solid">
            <a-radio-button value="start"> start </a-radio-button>
            <a-radio-button value="end"> end </a-radio-button>
            <a-radio-button value="center"> center </a-radio-button>
            <a-radio-button value="space-between"> space-between </a-radio-button>
            <a-radio-button value="space-around"> space-around </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">栅格间隔，只对水平布局有效(px):</div>
        <div class="control-panel-item-content">
          <a-slider
            v-model:value="gutterKey"
            :min="0"
            :max="Object.keys(gutters).length - 1"
            :marks="gutters"
            :step="null"
          />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否启用栅格:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="spanEnabled" checked-children="开" un-checked-children="关" />
        </div>
      </div>
      <div class="control-panel-item">
        <div v-show="spanEnabled" class="control-panel-item-label">标签栅格占位格数，只对水平布局有效:</div>
        <div v-show="spanEnabled" class="control-panel-item-content">
          <a-slider
            v-model:value="labelSpanCountKey"
            :min="0"
            :max="Object.keys(labelSpanCounts).length - 1"
            :marks="labelSpanCounts"
            :step="null"
          />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">是否显示冒号，只对水平布局有效:</div>
        <div class="control-panel-item-content">
          <a-switch v-model:checked="colon" checked-children="显示" un-checked-children="关闭" />
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">标题对齐方向:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="labelAlign" button-style="solid">
            <a-radio-button value="left"> left </a-radio-button>
            <a-radio-button value="center"> center </a-radio-button>
            <a-radio-button value="right"> right </a-radio-button>
          </a-radio-group>
        </div>
      </div>
      <div class="control-panel-item">
        <div class="control-panel-item-label">内容对齐方向:</div>
        <div class="control-panel-item-content">
          <a-radio-group v-model:value="contentAlign" button-style="solid">
            <a-radio-button value="left"> left </a-radio-button>
            <a-radio-button value="center"> center </a-radio-button>
            <a-radio-button value="right"> right </a-radio-button>
          </a-radio-group>
        </div>
      </div>
    </div>
    <a-divider />
    <mapgis-ui-row-flex
      :type="type"
      :align="align"
      :justify="justify"
      :gutter="gutters[gutterKey]"
      :span="span"
      :colon="colon"
      :labelAlign="labelAlign"
      :contentAlign="contentAlign"
      label="Radio 单选框"
    >
      <a-radio-group v-model:value="value2" button-style="solid">
        <a-radio-button value="a"> Hangzhou </a-radio-button>
        <a-radio-button value="b"> Shanghai </a-radio-button>
        <a-radio-button value="c"> Beijing </a-radio-button>
        <a-radio-button value="d"> Chengdu </a-radio-button>
      </a-radio-group>
    </mapgis-ui-row-flex>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const value1 = ref<string>('a')
const value2 = ref<string>('a')

const gutters = reactive({})
const labelSpanCounts = {}

;[0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80].forEach((value, i) => {
  gutters[i] = value
})
;[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach((value, i) => {
  labelSpanCounts[i] = value
})

const type = ref('horizontal')
const align = ref('middle')
const justify = ref('start')
const gutterKey = ref(0)
const spanEnabled = ref(true)
const labelSpanCountKey = ref(2)
const colon = ref(true)
const labelAlign = ref('left')
const contentAlign = ref('left')

const span = computed(() => {
  return spanEnabled.value
    ? [labelSpanCounts[labelSpanCountKey.value], 24 - labelSpanCounts[labelSpanCountKey.value]]
    : [undefined, undefined]
})
</script>

<style lang="less" scoped>
.row-flex-preview {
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
