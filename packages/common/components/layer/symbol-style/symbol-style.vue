<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-symbol-style-marker
        v-if="isMarkerSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        @change="emit('change', $event)"
      />
      <mapgis-symbol-style-line
        v-if="isLineSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        @change="emit('change', $event)"
      />
      <mapgis-symbol-style-fill
        v-if="isFillSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        @change="emit('change', $event)"
      />
      <mapgis-symbol-style-text
        v-if="isTextSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        @change="emit('change', $event)"
      />
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleProps, symbolStyleEmits } from './types'
import { useSymbolStyle } from './use-symbol-style'

defineOptions({
  name: 'MapgisSymbolStyle'
})

const props = defineProps(symbolStyleProps)
const emit = defineEmits(symbolStyleEmits)

const ns = useNamespace('symbol-style')

const { wrapperComponent, isMarkerSymbol, isLineSymbol, isFillSymbol, isTextSymbol } = useSymbolStyle(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
