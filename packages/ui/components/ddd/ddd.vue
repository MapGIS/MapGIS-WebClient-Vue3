<template>
  <div :class="[ns.b()]">
    <slot>Ddd</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { dddProps, dddEmits } from './types'
import { useDdd } from './use-ddd'

defineOptions({
  name: 'Ddd'
})

const props = defineProps(dddProps)
const emit = defineEmits(dddEmits)

const ns = useNamespace('ddd')

const {} = useDdd(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
