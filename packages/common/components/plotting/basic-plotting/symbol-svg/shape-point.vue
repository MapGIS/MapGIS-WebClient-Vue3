<template>
  <svg :width="size * 2" :height="size * 2">
    <g v-html="shapeSvg" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  shape: { type: String, default: 'circle' },
  size: { type: Number, default: 12 },
  fill: { type: String, default: 'red' },
  stroke: { type: String, default: 'black' },
  strokeWidth: { type: Number, default: 2 }
})

const cx = props.size
const cy = props.size
const r = props.size / 2

const shapeSvg = computed(() => {
  switch (props.shape) {
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="${r}"
          fill="${props.fill}" stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    case 'square':
      return `<rect x="${cx - r}" y="${cy - r}" width="${props.size}" height="${props.size}"
          fill="${props.fill}" stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    case 'diamond':
      return `<polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}"
          fill="${props.fill}" stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    case 'triangle':
      return `<polygon points="${cx},${cy - r} ${cx + r},${cy + r} ${cx - r},${cy + r}"
          fill="${props.fill}" stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    case 'x':
      return `
          <line x1="${cx - r}" y1="${cy - r}" x2="${cx + r}" y2="${cy + r}"
            stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />
          <line x1="${cx + r}" y1="${cy - r}" x2="${cx - r}" y2="${cy + r}"
            stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    case 'cross':
      return `
          <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}"
            stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />
          <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}"
            stroke="${props.stroke}" stroke-width="${props.strokeWidth}" />`

    default:
      return ''
  }
})
</script>
