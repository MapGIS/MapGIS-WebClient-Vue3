<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-collapse expandIconPosition="end" v-if="isSimpleTheme && renderer" v-model:activeKey="activePanel">
        <a-collapse-panel header="符号" key="symbol">
          <mapgis-symbol-style
            :symbol="renderer.symbol"
            :hasFormWrapper="false"
            :renderMode="renderMode"
            @change="handleSymbolChange"
          >
          </mapgis-symbol-style>
        </a-collapse-panel>
      </a-collapse>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleSimpleThemeProps, layerStyleSimpleThemeEmits } from './types'
import { useLayerStyleSimpleTheme } from './use-layer-style-simple-theme'

defineOptions({
  name: 'MapgisLayerStyleSimpleTheme'
})

const props = defineProps(layerStyleSimpleThemeProps)
const emit = defineEmits(layerStyleSimpleThemeEmits)

const ns = useNamespace('layer-style-simple-theme')

const { activePanel, renderer, wrapperComponent, renderMode, isSimpleTheme, handleSymbolChange } =
  useLayerStyleSimpleTheme(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
