<template>
  <div :class="[ns.b()]">
    <template v-if="isSvg">
      <i class="svg-icon" :style="{ width: width + 'px', height: height + 'px' }" v-html="icon"> </i>
    </template>
    <img
      v-else-if="isBase64"
      :style="{ width: width + 'px', height: height + 'px', display: 'block' }"
      :src="icon"
      fit="contain"
    />
    <img v-else :style="{ width: width + 'px', height: height + 'px', display: 'block' }" :src="icon" fit="contain" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { iconIdentityProps, iconIdentityEmits } from './types'
import { useIconIdentity } from './use-icon-identity'

defineOptions({
  name: 'MapgisUiIconIdentity'
})

const props = defineProps(iconIdentityProps)
const emit = defineEmits(iconIdentityEmits)

const ns = useNamespace('icon-identity', ref('mapgis-ui'))

const { isSvg, isBase64 } = useIconIdentity(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
