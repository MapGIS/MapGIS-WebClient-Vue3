<template>
  <div :class="[ns.b()]">
    <slot>Viewshed</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { viewshedProps, viewshedEmits } from './types'
import { useViewshed } from './use-viewshed'

defineOptions({
  name: 'Mapgis3dViewshed'
})

const props = defineProps(viewshedProps)
const emit = defineEmits(viewshedEmits)

const ns = useNamespace('3d-viewshed')

const {} = useViewshed(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
