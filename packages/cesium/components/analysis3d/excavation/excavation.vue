<template>
  <div :class="[ns.b()]">
    <slot>Excavation</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { excavationProps, excavationEmits } from './types'
import { useExcavation } from './use-excavation'

defineOptions({
  name: 'Mapgis3dExcavation'
})

const props = defineProps(excavationProps)
const emit = defineEmits(excavationEmits)

const ns = useNamespace('3d-excavation')

const { analysis, clear } = useExcavation(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
