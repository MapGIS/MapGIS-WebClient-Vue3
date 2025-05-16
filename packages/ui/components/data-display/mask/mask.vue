<template>
  <div></div>
</template>

<script setup lang="ts">
import { maskProps, maskEmits } from './types'
import { useMask } from './use-mask'

defineOptions({
  name: 'MapgisUiMask'
})

const props = defineProps(maskProps)
const emit = defineEmits(maskEmits)

const { addMask, removeMask, updateMaskText } = useMask(props, emit)

defineExpose({
  addMask,
  removeMask,
  updateMaskText
})
</script>

<style lang="less">
@import './style/index.less';
</style>
