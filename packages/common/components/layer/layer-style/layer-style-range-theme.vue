<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-collapse expandIconPosition="end" v-if="isRangeTheme && renderer" v-model:activeKey="activePanel">
        <a-collapse-panel header="专题" key="basic">
          <a-form-item label="字段">
            <a-select v-model:value="renderer.field" @change="handleFieldChange">
              <a-select-option v-for="field in validFields" :key="field.name">
                <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="分段数">
            <a-select
              v-model:value="classBreakCount"
              :disabled="renderer.field == null || renderer.field === ''"
              @change="handleClassBreakCountChange"
            >
              <a-select-option v-for="n in 19" :key="n + 1" :value="n + 1">
                {{ n + 1 }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-collapse-panel>
        <a-collapse-panel header="符号" key="symbol" :forceRender="true">
          <mapgis-symbol-style
            :symbol="renderer.defaultSymbol"
            :typeSwitchEnabled="false"
            :hasFormWrapper="false"
            :renderMode="renderMode"
            @change="handleDefaultSymbolChange"
          >
            <template #color>
              <a-form-item label="颜色">
                <mapgis-ui-gradient-color-select
                  ref="gradientColorSelectRef"
                  v-model:colors="symbolGradientColor"
                  @change="handleColorsChange"
                >
                </mapgis-ui-gradient-color-select>
              </a-form-item>
              <a-form-item label="透明度">
                <mapgis-ui-input-number-panel
                  v-model:value="symbolColorAlpha"
                  size="medium"
                  :range="[0, 1]"
                  :rangeShow="false"
                  :step="0.01"
                  :slider="true"
                  :labelCol="{ span: 0 }"
                  :wrapperCol="{ span: 24 }"
                  @change="handleColorAlphaChange"
                />
              </a-form-item>
            </template>
          </mapgis-symbol-style>
        </a-collapse-panel>
        <a-collapse-panel header="分段值" key="range">
          <mapgis-ui-classification-setting
            :items="classBreakInfoItems"
            configLabel="符号"
            valueLabel="字段值"
            :uniqueValue="false"
            :rangeItemCountEditable="false"
            configColumnWidth="25%"
            @change="handleBreakInfoItemsChange"
          >
            <template #config="{ record }">
              <a-flex align="center" justify="space-around">
                <a-checkbox
                  v-model:checked="record.config.visible"
                  @change="handleClassBreakVisibleChange(record, $event)"
                />
                <a-popover trigger="click" :overlayClassName="ns.e('popover')" placement="right">
                  <template #content>
                    <mapgis-symbol-style
                      :symbol="record.config.symbol"
                      :typeSwitchEnabled="false"
                      :renderMode="renderMode"
                      @change="handleClassBreakSymbolChange(record, $event)"
                    />
                  </template>
                  <mapgis-ui-iconfont
                    v-if="isPointGeometryType"
                    type="mapgis-dian"
                    :style="{
                      color: symbolColor2Rgba(record.config.symbol.color),
                      fontSize: `${record.config.symbol.size}px`
                    }"
                  />
                  <mapgis-ui-iconfont
                    v-else-if="isLineGeometryType"
                    type="mapgis-xian"
                    :style="{
                      color: symbolColor2Rgba(record.config.symbol.color)
                    }"
                  />
                  <mapgis-ui-iconfont
                    v-else-if="isPolygonGeometryType"
                    type="mapgis-qu"
                    :style="{
                      color: symbolColor2Rgba(record.config.symbol.color)
                    }"
                  />
                </a-popover>
              </a-flex>
            </template>
          </mapgis-ui-classification-setting>
        </a-collapse-panel>
      </a-collapse>
    </component>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleRangeThemeProps, layerStyleRangeThemeEmits } from './types'
import { useLayerStyleRangeTheme } from './use-layer-style-range-theme'

defineOptions({
  name: 'MapgisLayerStyleRangeTheme'
})

const props = defineProps(layerStyleRangeThemeProps)
const emit = defineEmits(layerStyleRangeThemeEmits)

const ns = useNamespace('layer-style-range-theme')

const gradientColorSelectRef = ref()

const {
  activePanel,
  classBreakCount,
  symbolGradientColor,
  symbolColorAlpha,
  renderer,
  renderMode,
  // 计算属性
  validFields,
  classBreakInfoItems,
  wrapperComponent,
  isRangeTheme,
  isPointGeometryType,
  isLineGeometryType,
  isPolygonGeometryType,
  // 方法
  symbolColor2Rgba,
  handleFieldChange,
  handleClassBreakCountChange,
  handleDefaultSymbolChange,
  handleColorsChange,
  handleColorAlphaChange,
  handleClassBreakVisibleChange,
  handleClassBreakSymbolChange,
  handleBreakInfoItemsChange
} = useLayerStyleRangeTheme(props, emit, gradientColorSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/popover.less';
</style>
