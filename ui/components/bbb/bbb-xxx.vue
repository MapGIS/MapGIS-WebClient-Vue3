<template>
  <div :class="[ns.b()]">
    <slot>BbbXxx</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { bbbXxxProps, bbbXxxEmits } from './types'
import { useBbbXxx } from './use-bbb-xxx'

defineOptions({
  name: 'BbbXxx'
})

const props = defineProps(bbbXxxProps)
const emit = defineEmits(bbbXxxEmits)

const ns = useNamespace('bbb-xxx')

const {} = useBbbXxx(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
