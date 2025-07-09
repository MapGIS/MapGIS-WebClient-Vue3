<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-collapse expandIconPosition="end" v-if="isGraduatedSymbolTheme && renderer" v-model:activeKey="activePanel">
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
            :symbol="renderer.symbol"
            :typeSwitchEnabled="false"
            :hasFormWrapper="false"
            @change="handleDefaultSymbolChange"
          >
            <template #size>
              <a-form-item label="最小半径">
                <mapgis-ui-input-number-panel
                  v-model:value="symbolMinSize"
                  size="medium"
                  :range="[1, 30]"
                  :rangeShow="false"
                  :step="1"
                  :slider="true"
                  :labelCol="{ span: 0 }"
                  :wrapperCol="{ span: 24 }"
                  @change="handleMinSizeChange"
                />
              </a-form-item>
              <a-form-item label="最大半径">
                <mapgis-ui-input-number-panel
                  v-model:value="symbolMaxSize"
                  size="medium"
                  :range="[1, 30]"
                  :rangeShow="false"
                  :step="1"
                  :slider="true"
                  :labelCol="{ span: 0 }"
                  :wrapperCol="{ span: 24 }"
                  @change="handleMaxSizeChange"
                />
              </a-form-item>
            </template>
          </mapgis-symbol-style>
        </a-collapse-panel>
      </a-collapse>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleGraduatedSymbolThemeProps, layerStyleGraduatedSymbolThemeEmits } from './types'
import { useLayerStyleGraduatedSymbolTheme } from './use-layer-style-graduated-symbol-theme'

defineOptions({
  name: 'MapgisLayerStyleGraduatedSymbolTheme'
})

const props = defineProps(layerStyleGraduatedSymbolThemeProps)
const emit = defineEmits(layerStyleGraduatedSymbolThemeEmits)

const ns = useNamespace('layer-style-graduated-symbol-theme')

const {
  activePanel,
  symbolMinSize,
  symbolMaxSize,
  renderer,
  // 计算属性
  validFields,
  wrapperComponent,
  isGraduatedSymbolTheme,
  // 方法
  handleFieldChange,
  handleDefaultSymbolChange,
  handleMinSizeChange,
  handleMaxSizeChange
} = useLayerStyleGraduatedSymbolTheme(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
