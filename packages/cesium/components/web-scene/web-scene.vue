<template>
  <div :id="viewId" :class="[ns.b()]" @contextmenu.prevent>
    <slot v-if="initialized" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { webSceneProps, webSceneEmits } from './types'
import { useWebScene } from './use-web-scene'

defineOptions({
  name: 'MapgisWebScene'
})

const props = defineProps(webSceneProps)
const emit = defineEmits(webSceneEmits)

const ns = useNamespace('web-scene')

const { initialized } = useWebScene(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
