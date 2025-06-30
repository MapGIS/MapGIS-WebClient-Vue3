<template>
  <div :class="[ns.b()]">
    <!-- 测量控制按钮 -->
    <mapgis-ui-toolbar :bordered="false" size="small">
      <!-- 面积或长度设置按钮 -->
      <mapgis-ui-toolbar-command-group :removeLastCommandRightMargin="false">
        <mapgis-ui-toolbar-command
          v-for="item in measureItems"
          :key="item.label"
          :title="item.label"
          :icon="item.icon"
          :active="activeId === item.id"
          size="small"
          @click="handleMeasureClick(item)"
        />
      </mapgis-ui-toolbar-command-group>
      <mapgis-ui-toolbar-space />
      <!-- 清除或设置 -->
      <mapgis-ui-toolbar-command-group :removeFirstCommandLeftMargin="false">
        <mapgis-ui-toolbar-command title="清除" icon="mapgis-delete" @click="clearState" size="small" />
        <mapgis-ui-toolbar-command
          @click="showSettingPanel = !showSettingPanel"
          :active="showSettingPanel"
          title="设置"
          icon="mapgis-setting"
          size="small"
        />
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="单位" v-if="unitOptions && unitOptions.length">
        <!-- 面积或长度单位选择 -->
        <a-select
          v-model:value="unit"
          :options="unitOptions"
          :class="ns.e('unit')"
          size="small"
          placeholder="单位选择"
          @change="handleUnitChange"
        />
      </a-form-item>
      <slot name="config" />
    </mapgis-ui-setting-form>
    <!-- 测量结果 -->
    <div v-if="measureResult && measureResult.length" :class="ns.e('result')">
      <div v-for="{ label, value, unit } in measureResult" :key="value">
        <span v-if="value !== undefined">
          {{ `${label}：${value}${unit}` }}
        </span>
      </div>
    </div>
    <!-- 设置面板 -->
    <div :class="ns.e('setting')" v-if="showSettingPanel">
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default">
        <a-form-item label="线样式">
          <a-select v-model:value="measureStyle.lineStyle" :options="lineOptions" :auto-width="true" />
        </a-form-item>
        <a-form-item label="线颜色">
          <mapgis-ui-color-picker :disableAlpha="false" :showColorText="false" v-model:color="measureStyle.lineColor" />
        </a-form-item>
        <a-form-item label="线宽度">
          <a-input-number v-model:value="measureStyle.lineWidth" :min="1" :auto-width="true" />
        </a-form-item>
        <a-form-item label="填充颜色">
          <mapgis-ui-color-picker :disableAlpha="false" :showColorText="false" v-model:color="measureStyle.fillColor" />
        </a-form-item>
      </mapgis-ui-setting-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { basicMeasureProps, basicMeasureEmits } from './types'
import { useBasicMeasure } from './use-basic-measure'

defineOptions({
  name: 'MapgisBasicMeasure'
})

const props = defineProps(basicMeasureProps)
const emit = defineEmits(basicMeasureEmits)

const ns = useNamespace('basic-measure')

const {
  measureItems,
  measureStyle,
  activeId,
  unit,
  unitOptions,
  showSettingPanel,
  measureResult,
  lineOptions,
  handleMeasureClick,
  handleUnitChange,
  updateActiveMeasureItem,
  clearState
} = useBasicMeasure(props, emit)

defineExpose({
  updateActiveMeasureItem,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
