<template>
  <div :class="[ns.b()]">
    <slot>Skyline</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { skylineProps, skylineEmits } from './types'
import { useSkyline } from './use-skyline'

defineOptions({
  name: 'Mapgis3dSkyline'
})

const props = defineProps(skylineProps)
const emit = defineEmits(skylineEmits)

const ns = useNamespace('3d-skyline')

const {} = useSkyline(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
