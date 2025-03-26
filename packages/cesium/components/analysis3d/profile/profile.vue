<template>
  <div :class="[ns.b()]">
    <slot>Profile</slot>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/client-vue-ui-utils'
import { profileProps, profileEmits } from './types'
import { useProfile } from './use-profile'

defineOptions({
  name: 'Mapgis3dProfile'
})

const props = defineProps(profileProps)
const emit = defineEmits(profileEmits)

const ns = useNamespace('3d-profile')

const {} = useProfile(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
