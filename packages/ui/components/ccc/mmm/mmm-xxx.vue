<template>
  <div :class="[ns.b()]">
    <slot>MmmXxx</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { mmmXxxProps, mmmXxxEmits } from './types'
import { useMmmXxx } from './use-mmm-xxx'

defineOptions({
  name: 'MmmXxx'
})

const props = defineProps(mmmXxxProps)
const emit = defineEmits(mmmXxxEmits)

const ns = useNamespace('mmm-xxx')

const {} = useMmmXxx(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
