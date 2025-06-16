<template>
  <svg :width="svgSize" :height="svgSize" :viewBox="`0 0 ${svgSize} ${svgSize}`" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern
        v-if="fillPattern !== 'solid'"
        :id="patternId"
        patternUnits="userSpaceOnUse"
        :width="patternSize"
        :height="patternSize"
      >
        <template v-if="fillPattern === 'horizontal'">
          <path :d="`M 0 ${patternSize / 2} H ${patternSize}`" :stroke="patternColor" stroke-width="1" />
        </template>
        <template v-else-if="fillPattern === 'vertical'">
          <path :d="`M ${patternSize / 2} 0 V ${patternSize}`" :stroke="patternColor" stroke-width="1" />
        </template>
        <template v-else-if="fillPattern === 'cross'">
          <path
            :d="`M 0 ${patternSize / 2} H ${patternSize} M ${patternSize / 2} 0 V ${patternSize}`"
            :stroke="patternColor"
            stroke-width="1"
          />
        </template>
        <template v-else-if="fillPattern === 'diagonal-cross'">
          <path
            :d="`M 0 0 L ${patternSize} ${patternSize} M ${patternSize} 0 L 0 ${patternSize}`"
            :stroke="patternColor"
            stroke-width="1"
          />
        </template>
        <template v-else-if="fillPattern === 'backward-diagonal'">
          <path :d="`M 0 ${patternSize} L ${patternSize} 0`" :stroke="patternColor" stroke-width="1" />
        </template>
        <template v-else-if="fillPattern === 'forward-diagonal'">
          <path :d="`M 0 0 L ${patternSize} ${patternSize}`" :stroke="patternColor" stroke-width="1" />
        </template>
      </pattern>
    </defs>

    <rect
      x="0"
      y="0"
      :width="svgSize"
      :height="svgSize"
      :fill="fillPattern === 'solid' ? patternColor : fillPattern === 'none' ? 'none' : `url(#${patternId})`"
      :stroke="strokeColor"
      :stroke-width="strokeWidth"
      :stroke-dasharray="dashArrayMap[linePattern] || ''"
    />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: { type: Number, default: 6 }, // 图形尺寸
  patternSize: { type: Number, default: 6 }, // pattern 图案尺寸
  fillPattern: {
    type: String,
    default: 'solid' // 'solid', 'horizontal', 'vertical', etc.
  },
  patternColor: { type: String, default: '#000' },
  strokeColor: { type: String, default: '#000' },
  strokeWidth: { type: Number, default: 1 },
  linePattern: {
    type: String,
    default: 'solid'
  },
  index: {
    type: [Number, String],
    default: 0
  }
})

const svgSize = computed(() => props.size * 2)

const patternId = computed(() => `pattern-${props.fillPattern}-${props.index}`)

const dashArrayMap = {
  solid: '',
  none: '',
  dash: '8,4',
  dot: '2,4',
  dash_dot: '8,4,2,4',
  long_dash: '16,6',
  long_dash_dot: '16,6,2,6',
  long_dash_dot_dot: '16,6,2,6,2,6',
  short_dash: '4,2',
  short_dash_dot: '4,2,2,2',
  short_dash_dot_dot: '4,2,2,2,2,2'
}
</script>
