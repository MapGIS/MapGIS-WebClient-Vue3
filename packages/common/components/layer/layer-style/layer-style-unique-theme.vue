<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-collapse expandIconPosition="end" v-if="isUniqueTheme && renderer" v-model:activeKey="activePanel">
        <a-collapse-panel header="专题" key="basic">
          <a-form-item label="字段">
            <a-select v-model:value="renderer.field" @change="handleFieldChange">
              <a-select-option v-for="field in validFields" :key="field.name">
                <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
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
        <a-collapse-panel header="单值" key="unique">
          <mapgis-ui-classification-setting
            :items="uniqueValueInfoItems"
            configLabel="符号"
            valueLabel="字段值"
            :uniqueValue="true"
            :valueReadonly="true"
          >
            <template #config="{ record }">
              <a-flex align="center" justify="space-around">
                <a-checkbox
                  v-model:checked="record.config.visible"
                  @change="handleUniqueValueVisibleChange(record, $event)"
                />
                <a-popover trigger="click" :overlayClassName="ns.e('popover')" placement="right">
                  <template #content>
                    <mapgis-symbol-style
                      :symbol="record.config.symbol"
                      :typeSwitchEnabled="false"
                      :renderMode="renderMode"
                      @change="handleUniqueValueSymbolChange(record, $event)"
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
import { layerStyleUniqueThemeProps, layerStyleUniqueThemeEmits } from './types'
import { useLayerStyleUniqueTheme } from './use-layer-style-unique-theme'

defineOptions({
  name: 'MapgisLayerStyleUniqueTheme'
})

const props = defineProps(layerStyleUniqueThemeProps)
const emit = defineEmits(layerStyleUniqueThemeEmits)

const ns = useNamespace('layer-style-unique-theme')

const gradientColorSelectRef = ref()

const {
  activePanel,
  symbolGradientColor,
  symbolColorAlpha,
  renderer,
  renderMode,
  // 计算属性
  validFields,
  uniqueValueInfoItems,
  wrapperComponent,
  isUniqueTheme,
  isPointGeometryType,
  isLineGeometryType,
  isPolygonGeometryType,
  // 方法
  symbolColor2Rgba,
  handleFieldChange,
  handleDefaultSymbolChange,
  handleColorsChange,
  handleColorAlphaChange,
  handleUniqueValueVisibleChange,
  handleUniqueValueSymbolChange
} = useLayerStyleUniqueTheme(props, emit, gradientColorSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/popover.less';
</style>
