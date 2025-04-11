<template>
  <div :class="[ns.b()]">
    <slot>Flatten</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { flattenProps, flattenEmits } from './types'
import { useFlatten } from './use-flatten'

defineOptions({
  name: 'Mapgis3dFlatten'
})

const props = defineProps(flattenProps)
const emit = defineEmits(flattenEmits)

const ns = useNamespace('3d-flatten')

const { analysis, clear } = useFlatten(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
