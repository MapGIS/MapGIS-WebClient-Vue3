<template>
  <div :class="[ns.b()]">
    <slot>ParticleSystem</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-hooks'
import { particleSystemProps, particleSystemEmits } from './types'
import { useParticleSystem } from './use-particle-system'

defineOptions({
  name: 'Mapgis3dParticleSystem'
})

const props = defineProps(particleSystemProps)
const emit = defineEmits(particleSystemEmits)

const ns = useNamespace('3d-particle-system')

const { getParticles, clear } = useParticleSystem(props, emit)

defineExpose({
  getParticles,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
