<template>
  <div v-if="isSimpleMarkerSymbol || isSimpleLineSymbol || isSimpleFillSymbol || isSimpleTextSymbol" :class="[ns.b()]">
    <a-popover trigger="click" :overlayClassName="ns.e('popover')" placement="right">
      <template #content>
        <mapgis-symbol-style
          :symbol="symbol"
          :typeSwitchEnabled="false"
          :showText="false"
          @change="emit('change', $event)"
        />
      </template>
      <SymbolSvgRenderer v-if="isSimpleMarkerSymbol" :symbol="{ ...symbol, size: 20 }"> </SymbolSvgRenderer>
      <SymbolSvgRenderer v-if="isSimpleLineSymbol" :symbol="{ ...symbol }" :height="20"> </SymbolSvgRenderer>
      <SymbolSvgRenderer v-if="isSimpleFillSymbol" :symbol="{ ...symbol }" :width="80" :height="20">
      </SymbolSvgRenderer>
      <SymbolSvgRenderer v-if="isSimpleTextSymbol" :symbol="{ ...symbol }" :height="20"> </SymbolSvgRenderer>
    </a-popover>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleRendererProps, symbolStyleRendererEmits } from './types'
import { useSymbolStyleRenderer } from './use-symbol-style-renderer'
import SymbolSvgRenderer from './symbol-svg/symbol-svg-renderer.vue'

defineOptions({
  name: 'MapgisSymbolStyleRenderer'
})

const props = defineProps(symbolStyleRendererProps)
const emit = defineEmits(symbolStyleRendererEmits)

const ns = useNamespace('symbol-style-renderer')

const { symbol, isSimpleMarkerSymbol, isSimpleLineSymbol, isSimpleFillSymbol, isSimpleTextSymbol } =
  useSymbolStyleRenderer(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/popover.less';
</style>
