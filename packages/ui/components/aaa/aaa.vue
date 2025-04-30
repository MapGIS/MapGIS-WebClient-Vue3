<template>
  <button :class="[ns.b(), type && ns.m(`${type}`)]" @click="handleClick">
    <slot>Aaa</slot>
  </button>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { aaaProps, aaaEmits } from './types'
import { useAaa } from './use-aaa'

defineOptions({
  name: 'Aaa'
})

const props = defineProps(aaaProps)
const emit = defineEmits(aaaEmits)

const ns = useNamespace('aaa')

const { handleClick } = useAaa(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
