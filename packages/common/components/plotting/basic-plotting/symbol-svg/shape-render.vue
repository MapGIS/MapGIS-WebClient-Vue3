<template>
  <component :is="shapeComponent" v-bind="shapeProps" />
</template>

<script setup>
import { computed, watch } from 'vue'

import ShapeDot from './shape-point.vue'
import ShapeLine from './shape-line.vue'
import ShapePolygon from './shape-polygon.vue'
import ShapeText from './shape-text.vue'

const props = defineProps({
  shapeType: {
    type: String,
    default: ''
  },
  shape: {
    type: Object,
    required: true
  }
})

// 决定渲染哪个组件
const shapeComponent = computed(() => {
  switch (props.shape?.type) {
    case 'simple-marker':
      return ShapeDot
    case 'simple-line':
      return ShapeLine
    case 'simple-fill':
      return ShapePolygon
    case 'text':
      return ShapeText
    default:
      return null
  }
})

const shapeProps = computed(() => {
  const { shape } = props
  switch (shape?.type) {
    case 'simple-marker':
      return {
        shape: props.shapeType || shape.style,
        fill: shape.color.toCssRGBAString(),
        stroke: shape.outline.color.toCssRGBAString(),
        size: props.size || 12
      }
    case 'simple-line':
      return {
        type: props.shapeType || shape.style,
        stroke: shape.color.toCssRGBAString()
      }
    case 'simple-fill':
      return {
        fillPattern: props.shapeType || shape.style,
        patternColor: shape.color.toCssRGBAString(),
        strokeColor: shape.outline.color.toCssRGBAString(),
        linePattern: shape.outline.style,
        size: props.size || 14
      }
    case 'text':
      return {
        shape: props.shapeType,
        color: shape.color.toCssRGBAString(),
        size: props.size || 18,
        fontFamily: shape.font.family
      }
    default:
      return {}
  }
})
</script>
