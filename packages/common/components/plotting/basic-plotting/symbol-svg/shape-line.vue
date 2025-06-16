<template>
  <svg :width="svgWidth" :height="svgHeight">
    <line
      :x1="x1"
      :y1="y1"
      :x2="x2"
      :y2="y2"
      :stroke="stroke"
      :stroke-width="strokeWidth"
      :stroke-dasharray="dashArray"
    />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  x1: { type: Number, default: 0 },
  y1: { type: Number, default: 0 },
  x2: { type: Number, default: 100 },
  y2: { type: Number, default: 0 },
  stroke: { type: String, default: 'black' },
  strokeWidth: { type: Number, default: 2 },
  type: {
    type: String,
    default: 'solid' // 支持 dash、dot、long_dash_dot 等
  }
})

const dashArrayMap = {
  solid: '',
  dash: '8,4',
  dot: '2,4',
  short_dot: '2,2',
  dash_dot: '8,4,2,4',
  long_dash: '16,6',
  long_dash_dot: '16,6,2,6',
  long_dash_dot_dot: '16,6,2,6,2,6',
  short_dash: '4,2',
  short_dash_dot: '4,2,2,2',
  short_dash_dot_dot: '4,2,2,2,2,2'
}

const dashArray = computed(() => dashArrayMap[props.type] || '')

// 自动调整 SVG 尺寸，避免线被裁剪
const svgWidth = computed(() => Math.abs(props.x2 - props.x1) + props.strokeWidth * 2)
const svgHeight = computed(() => Math.abs(props.y2 - props.y1) + props.strokeWidth * 2)
</script>
