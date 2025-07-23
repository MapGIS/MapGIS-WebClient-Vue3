<template>
  <component :is="symbolSvgComponent" v-bind="svgProps" />
</template>

<script setup>
import { computed, watch } from 'vue'
import { zondy } from '@mapgis/webclient-common'
import SymbolSvgMarker from './symbol-svg-marker.vue'
import SymbolSvgLine from './symbol-svg-line.vue'
import SymbolSvgFill from './symbol-svg-fill.vue'
import SymbolSvgText from './symbol-svg-text.vue'

const { SymbolType } = zondy.enum

const props = defineProps({
  symbol: {
    type: Object,
    required: true
  }
})

// 决定渲染哪个组件
const symbolSvgComponent = computed(() => {
  switch (props.symbol?.type) {
    case SymbolType.simpleMarker:
      return SymbolSvgMarker
    case SymbolType.simpleLine:
      return SymbolSvgLine
    case SymbolType.simpleFill:
      return SymbolSvgFill
    case SymbolType.text:
      return SymbolSvgText
    default:
      return null
  }
})

const svgProps = computed(() => {
  const { symbol } = props

  switch (symbol?.type) {
    case SymbolType.simpleMarker:
      return {
        shape: symbol.style,
        fill: symbol.color,
        stroke: symbol.outline?.color,
        size: symbol.size
      }
    case SymbolType.simpleLine:
      return {
        type: symbol.style,
        stroke: symbol.color
      }
    case SymbolType.simpleFill:
      return {
        fillStyle: symbol.style,
        fillColor: symbol.color,
        lineStyle: symbol.outline?.style,
        strokeColor: symbol.outline?.color
      }
    case SymbolType.text:
      return {
        size: symbol.size,
        color: symbol.color,
        fontFamily: symbol.font?.family
      }

    default:
      return {}
  }
})
</script>
