<template>
  <div :id="viewId || container" :class="[ns.b()]">
    <slot v-if="initialized" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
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
