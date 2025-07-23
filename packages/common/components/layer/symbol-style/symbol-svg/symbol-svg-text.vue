<template>
  <svg :width="size" :height="size" :viewBox="`-2 -2 ${size + 4} ${size + 4}`" xmlns="http://www.w3.org/2000/svg">
    <text
      :x="size / 2"
      :y="size / 2"
      dominant-baseline="central"
      text-anchor="middle"
      :fill="color"
      :font-size="size"
      :font-family="fontFamily"
    >
      {{ text }}
    </text>
  </svg>
</template>

<script setup>
const props = defineProps({
  size: { type: Number, default: 18 },
  color: { type: String, default: '#000' },
  text: { type: String, default: '文' },
  fontFamily: { type: String, default: 'sans-serif' }
})
</script>
