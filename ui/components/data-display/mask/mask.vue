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

const {} = useMask(props, emit)
</script>

<style lang="less">
@import './style/index.less';
</style>
