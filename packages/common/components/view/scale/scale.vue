<template>
  <div :class="[ns.b()]" ref="scaleRef"></div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { scaleProps, scaleEmits } from './types'
import { useScale } from './use-scale'

defineOptions({
  name: 'MapgisScale'
})

const props = defineProps(scaleProps)
const emit = defineEmits(scaleEmits)

const ns = useNamespace('scale')
const scaleRef = ref()

const {} = useScale(props, emit, scaleRef)
</script>

<style lang="less">
@import './style/index.less';
</style>
