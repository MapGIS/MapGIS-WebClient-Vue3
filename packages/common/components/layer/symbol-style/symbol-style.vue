<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-symbol-style-marker
        v-if="isMarkerSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        :typeSwitchEnabled="typeSwitchEnabled"
        :renderMode="renderMode"
        @change="emit('change', $event)"
      >
        <template #color>
          <slot name="color" />
        </template>
        <template #size>
          <slot name="size" />
        </template>
      </mapgis-symbol-style-marker>
      <mapgis-symbol-style-line
        v-if="isLineSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        :typeSwitchEnabled="typeSwitchEnabled"
        :renderMode="renderMode"
        @change="emit('change', $event)"
      >
        <template #color>
          <slot name="color" />
        </template>
      </mapgis-symbol-style-line>
      <mapgis-symbol-style-fill
        v-if="isFillSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        :typeSwitchEnabled="typeSwitchEnabled"
        :renderMode="renderMode"
        @change="emit('change', $event)"
      >
        <template #color>
          <slot name="color" />
        </template>
      </mapgis-symbol-style-fill>
      <mapgis-symbol-style-text
        v-if="isTextSymbol"
        :symbol="symbol"
        :hasFormWrapper="false"
        :typeSwitchEnabled="typeSwitchEnabled"
        :showText="attrs.showText"
        :renderMode="renderMode"
        @change="emit('change', $event)"
      >
        <template #color>
          <slot name="color" />
        </template>
      </mapgis-symbol-style-text>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useAttrs } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleProps, symbolStyleEmits } from './types'
import { useSymbolStyle } from './use-symbol-style'

defineOptions({
  name: 'MapgisSymbolStyle'
})

const props = defineProps(symbolStyleProps)
const emit = defineEmits(symbolStyleEmits)
const attrs = useAttrs()

const ns = useNamespace('symbol-style')

const { wrapperComponent, renderMode, isMarkerSymbol, isLineSymbol, isFillSymbol, isTextSymbol } = useSymbolStyle(
  props,
  emit
)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
