<template>
  <a-select :class="[ns.b()]" :value="colors" @change="handleColorsChange($event, false)" :disabled="disabled">
    <a-select-option v-for="option in colorsOptions" :key="option.colors" :value="option.colors">
      <div :class="[ns.e('item')]" :style="{ background: option.style }"></div>
    </a-select-option>
  </a-select>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { gradientColorSelectProps, gradientColorSelectEmits } from './types'
import { useGradientColorSelect } from './use-gradient-color-select'

defineOptions({
  name: 'MapgisUiGradientColorSelect'
})

const props = defineProps(gradientColorSelectProps)
const emit = defineEmits(gradientColorSelectEmits)

const ns = useNamespace('ui-gradient-color-select')

const { colorsOptions, generateColorSequence, handleColorsChange } = useGradientColorSelect(props, emit)

defineExpose({ generateColorSequence })
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
