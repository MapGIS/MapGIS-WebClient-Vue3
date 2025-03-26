<template>
  <div :class="[ns.b()]">
    <slot>Shadow</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { shadowProps, shadowEmits } from './types'
import { useShadow } from './use-shadow'

defineOptions({
  name: 'Mapgis3dShadow'
})

const props = defineProps(shadowProps)
const emit = defineEmits(shadowEmits)

const ns = useNamespace('3d-shadow')

const {} = useShadow(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
