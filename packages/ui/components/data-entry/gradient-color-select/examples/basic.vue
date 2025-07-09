<template>
  <h4>渐变颜色</h4>
  <mapgis-ui-gradient-color-select ref="gradientColorSelectRef" v-model:colors="colors" @change="handleColorsChange">
  </mapgis-ui-gradient-color-select>
  <br />
  <br />
  <h4>颜色序列</h4>
  <mapgis-ui-input-number-panel
    label="颜色数"
    v-model:value="count"
    size="small"
    :step="1"
    :slider="true"
    :range="[1, 100]"
    @change="handleGenerateColorSequence"
  />
  <mapgis-ui-input-number-panel
    label="不透明度"
    v-model:value="opacity"
    size="small"
    :step="0.1"
    :slider="true"
    :range="[0.0, 1.0]"
    @change="handleGenerateColorSequence"
  />
  <div style="height: 24px; margin: 8px 0">
    <span
      v-for="color in colorSqeuence"
      :key="color"
      :style="{ background: color, width: `${100 / colorSqeuence.length}%`, display: 'inline-block', height: '100%' }"
    >
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const gradientColorSelectRef = ref()
const colors = ref('')
const count = ref(10)
const opacity = ref(0.5)
const colorSqeuence = ref([])

function handleColorsChange(colors, isAuto) {
  console.log(colors)
  console.log(isAuto)
  handleGenerateColorSequence()
}

function handleGenerateColorSequence() {
  colorSqeuence.value = gradientColorSelectRef.value.generateColorSequence(colors.value, opacity.value, count.value)

  console.log(colorSqeuence)
}
</script>
