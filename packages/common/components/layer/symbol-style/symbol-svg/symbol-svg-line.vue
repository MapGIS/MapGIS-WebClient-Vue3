<template>
  <svg :width="width" :height="height">
    <line
      :x1="0"
      :y1="height / 2"
      :x2="width"
      :y2="height / 2"
      :stroke="stroke"
      :stroke-width="strokeWidth"
      :stroke-dasharray="dashArray"
    />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  width: { type: Number, default: 160 },
  height: { type: Number, default: 12 },
  stroke: { type: String, default: 'black' },
  strokeWidth: { type: Number, default: 3 },
  // 支持 dash、dot、long_dash_dot 等
  type: {
    type: String,
    default: 'solid'
  }
})

const dashArrayMap = {
  solid: '',
  'short-dot': '2,2',
  dot: '2,4',
  'short-dash': '4,2',
  dash: '8,4',
  'long-dash': '16,6',
  'short-dash-dot': '4,2,2,2',
  'dash-dot': '8,4,2,4',
  'long-dash-dot': '16,6,2,6',
  'short-dash-dot-dot': '4,2,2,2,2,2',
  'long-dash-dot-dot': '16,6,2,6,2,6'
}

const dashArray = computed(() => dashArrayMap[props.type] || '')
</script>
