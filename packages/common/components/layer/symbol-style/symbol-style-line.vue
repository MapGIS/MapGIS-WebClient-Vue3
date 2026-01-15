<template>
  <div :class="[ns.b()]">
    <component
      v-if="isLineSymbol"
      :is="wrapperComponent"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="isSimpleLineSymbol" label="样式">
        <a-select
          v-model:value="symbol.style"
          @change="updateSymbol"
          :class="ns.e('style')"
          :popupClassName="ns.e('popup')"
        >
          <a-select-option v-for="style in lineStyles" :value="style.value" :key="style.value" :title="style.label">
            <SymbolSvgRenderer :symbol="{ ...symbol, style: style.value }" :height="20"></SymbolSvgRenderer>
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="isSimpleLineSymbol" label="线头样式">
        <a-select v-model:value="symbol.cap" @change="updateSymbol">
          <a-select-option value="round"> 圆头 </a-select-option>
          <a-select-option value="butt"> 平头 </a-select-option>
          <a-select-option value="square"> 方头 </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="isSimpleLineSymbol" label="拐角样式">
        <a-select v-model:value="symbol.join" @change="updateSymbol">
          <a-select-option value="round"> 圆角 </a-select-option>
          <a-select-option value="miter"> 尖角 </a-select-option>
          <a-select-option value="bevel"> 斜角 </a-select-option>
        </a-select>
      </a-form-item>
      <slot name="color">
        <a-form-item v-if="isSimpleLineSymbol" label="颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
      </slot>
      <a-form-item v-if="isSimpleLineSymbol" label="宽度">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[1, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="symbol.width"
          addon-after="像素"
          @change="updateSymbol"
        />
      </a-form-item>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleLineProps, symbolStyleLineEmits } from './types'
import { useSymbolStyleLine } from './use-symbol-style-line'
import SymbolSvgRenderer from './symbol-svg/symbol-svg-renderer.vue'

defineOptions({
  name: 'MapgisSymbolStyleLine'
})

const props = defineProps(symbolStyleLineProps)
const emit = defineEmits(symbolStyleLineEmits)

const ns = useNamespace('symbol-style-line')

const { lineStyles, symbol, wrapperComponent, isLineSymbol, isSimpleLineSymbol, updateSymbol } = useSymbolStyleLine(
  props,
  emit
)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
