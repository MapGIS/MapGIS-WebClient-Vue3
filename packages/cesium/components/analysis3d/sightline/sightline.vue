<template>
  <div :class="[ns.b()]">
    <slot>Sightline</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { sightlineProps, sightlineEmits } from './types'
import { useSightline } from './use-sightline'

defineOptions({
  name: 'Mapgis3dSightline'
})

const props = defineProps(sightlineProps)
const emit = defineEmits(sightlineEmits)

const ns = useNamespace('3d-sightline')

const {} = useSightline(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
