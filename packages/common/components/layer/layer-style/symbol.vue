<template>
  <div :class="[ns.b()]">
    <mapgis-simple-marker-symbol
      v-if="symbol.type === SymbolType.simpleMarker"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-picture-marker-symbol
      v-if="symbol.type === SymbolType.pictureMarker"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-simple-line-symbol
      v-if="symbol.type === SymbolType.simpleLine"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-simple-fill-symbol
      v-if="symbol.type === SymbolType.simpleFill"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-picture-fill-symbol
      v-if="symbol.type === SymbolType.pictureFill"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-text-symbol
      v-if="symbol.type === SymbolType.text"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
    <mapgis-annotation-text-symbol
      v-if="symbol.type === SymbolType.mapgisText"
      :symbol="symbol"
      :show-title="showTitle"
      @symbol-changed="_symbolChanged"
      @close-panel="closePanel"
    />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolProps, symbolEmits } from './types'
import { useSymbol } from './use-symbol'

defineOptions({
  name: 'MapgisSymbol'
})

const props = defineProps(symbolProps)
const emit = defineEmits(symbolEmits)

const ns = useNamespace('layer-style')

const { symbol, showTitle, SymbolType, _symbolChanged, closePanel } = useSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
