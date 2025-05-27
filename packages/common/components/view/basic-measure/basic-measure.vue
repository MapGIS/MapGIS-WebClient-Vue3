<template>
  <div class="mapgis-basic-measure">
    <!-- 测量控制按钮 -->
    <mapgis-ui-toolbar :bordered="false">
      <!-- 面积或长度设置按钮 -->
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command
          v-for="item in measureItems"
          :key="item.label"
          :title="item.label"
          :icon="item.icon"
          :active="activeId === item.id"
          @click="enableMeasure(item)"
        />
      </mapgis-ui-toolbar-command-group>
      <!-- 面积或长度单位选择 -->
      <a-select
        v-model:value="unit"
        :options="unitOptions"
        class="measure-unit"
        size="small"
        placeholder="单位选择"
        @change="unitChange"
      />
      <!-- 清除或设置 -->
      <mapgis-ui-toolbar-command-group>
        <mapgis-ui-toolbar-command title="清除" icon="mapgis-shanchu_dianji" @click="clear" />
        <mapgis-ui-toolbar-command
          @click="showSettingPanel = !showSettingPanel"
          :active="showSettingPanel"
          title="设置"
          icon="mapgis-setting"
        />
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
    <!-- 测量结果 -->
    <div v-if="measureResult && measureResult.length" class="measure-result">
      <div v-for="{ label, value, unit } in measureResult" :key="value">
        <span v-if="value !== undefined">
          {{ `${label}：${value}${unit}` }}
        </span>
      </div>
    </div>
    <!-- 设置面板 -->
    <div class="measure-setting" v-if="showSettingPanel">
      <mapgis-ui-group-tab title="设置">
        <template #handle>
          <mapgis-ui-toolbar-command slot="handle" title="重置" icon="mapgis-redo" @click="onResetStyle" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="vertical">
        <a-form-item label="字体名称">
          <a-select v-model:value="style.fontFamily" :options="textOptions" :auto-width="true" />
        </a-form-item>
        <a-form-item label="字体颜色">
          <mapgis-ui-color-picker :disableAlpha="false" :showColorText="false" v-model:color="style.textColor" />
        </a-form-item>
        <a-form-item label="字体大小">
          <a-input-number v-model:value="style.fontSize" :min="12" :auto-width="true" />
        </a-form-item>
        <a-form-item label="线样式">
          <a-select v-model:value="style.lineStyle" :options="lineOptions" :auto-width="true" />
        </a-form-item>
        <a-form-item label="线颜色">
          <mapgis-ui-color-picker :disableAlpha="false" :showColorText="false" v-model:color="style.lineColor" />
        </a-form-item>
        <a-form-item label="线宽度">
          <a-input-number v-model:value="style.lineWidth" :min="1" :auto-width="true" />
        </a-form-item>
        <a-form-item label="填充颜色">
          <mapgis-ui-color-picker :disableAlpha="false" :showColorText="false" v-model:color="style.fillColor" />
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
  style,
  activeId,
  unit,
  unitOptions,
  showSettingPanel,
  measureResult,
  textOptions,
  lineOptions,
  enableMeasure,
  clear,
  onResetStyle,
  unitChange
} = useBasicMeasure(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
