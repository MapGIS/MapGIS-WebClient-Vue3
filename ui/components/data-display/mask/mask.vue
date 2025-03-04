<template>
  <div></div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { maskProps, maskEmits } from './types'
import { useMask } from './use-mask'

defineOptions({
  name: 'MapgisUiMask'
})

const props = defineProps(maskProps)
const emit = defineEmits(maskEmits)

const ns = useNamespace('ui-mask')

const {} = useMask(props, emit)
</script>

<style lang="less">
@import './style/index.less';
</style>
