<template>
  <div :class="[ns.b()]">
    <div :id="viewId" :class="[ns.e('container')]"></div>
    <slot v-if="initialized" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { webMapProps, webMapEmits } from './types'
import { useWebMap } from './use-web-map'

defineOptions({
  name: 'MapgisWebMap'
})

const props = defineProps(webMapProps)
const emit = defineEmits(webMapEmits)

const ns = useNamespace('web-map')

const { initialized } = useWebMap(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/attribute-table.less';
</style>

<style lang="less">
@import './style/popup.less';
</style>
