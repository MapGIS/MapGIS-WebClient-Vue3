<template>
  <div :class="[ns.b()]">
    <slot>Uuu</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { uuuProps, uuuEmits } from './types'
import { useUuu } from './use-uuu'

defineOptions({
  name: 'Uuu'
})

const props = defineProps(uuuProps)
const emit = defineEmits(uuuEmits)

const ns = useNamespace('uuu')

const {} = useUuu(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
