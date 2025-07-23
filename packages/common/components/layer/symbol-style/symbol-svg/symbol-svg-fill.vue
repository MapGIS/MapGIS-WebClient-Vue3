<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern
        v-if="fillStyle !== 'solid'"
        :id="patternId"
        patternUnits="userSpaceOnUse"
        :width="patternSize"
        :height="patternSize"
      >
        <template v-if="fillStyle === 'forward-diagonal'">
          <path :d="`M 0 0 L ${patternSize} ${patternSize}`" :stroke="fillColor" stroke-width="1" />
        </template>
        <template v-else-if="fillStyle === 'backward-diagonal'">
          <path :d="`M 0 ${patternSize} L ${patternSize} 0`" :stroke="fillColor" stroke-width="1" />
        </template>
        <template v-else-if="fillStyle === 'cross'">
          <path
            :d="`M 0 ${patternSize / 2} H ${patternSize} M ${patternSize / 2} 0 V ${patternSize}`"
            :stroke="fillColor"
            stroke-width="1"
          />
        </template>
        <template v-else-if="fillStyle === 'diagonal-cross'">
          <path
            :d="`M 0 0 L ${patternSize} ${patternSize} M ${patternSize} 0 L 0 ${patternSize}`"
            :stroke="fillColor"
            stroke-width="1"
          />
        </template>
        <template v-else-if="fillStyle === 'horizontal'">
          <path :d="`M 0 ${patternSize / 2} H ${patternSize}`" :stroke="fillColor" stroke-width="1" />
        </template>
        <template v-else-if="fillStyle === 'vertical'">
          <path :d="`M ${patternSize / 2} 0 V ${patternSize}`" :stroke="fillColor" stroke-width="1" />
        </template>
      </pattern>
    </defs>
    <rect
      x="0"
      y="0"
      :width="width"
      :height="height"
      :fill="fillStyle === 'solid' ? fillColor : fillStyle === 'none' ? 'none' : `url(#${patternId})`"
      :stroke="strokeColor"
      :stroke-width="strokeWidth"
      :stroke-dasharray="dashArrayMap[lineStyle] || ''"
    />
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'

const props = defineProps({
  width: { type: Number, default: 160 },
  height: { type: Number, default: 18 },
  // 填充样式，'solid', 'horizontal', 'vertical', etc.
  fillStyle: {
    type: String,
    default: 'solid'
  },
  fillColor: { type: String, default: '#000' },
  // pattern 图案尺寸
  patternSize: { type: Number, default: 6 },
  lineStyle: {
    type: String,
    default: 'solid'
  },
  strokeColor: { type: String, default: 'transparent' },
  strokeWidth: { type: Number, default: 2 }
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

const patternId = computed(() => `pattern-${props.fillStyle}-${uuid()}`)
</script>
