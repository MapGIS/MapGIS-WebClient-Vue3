<template>
  <div :class="[ns.b()]">
    <template v-if="isMapgisIconfont">
      <mapgis-ui-iconfont :type="icon" :style="{ fontSize: `${height}px` }"></mapgis-ui-iconfont>
    </template>
    <template v-else-if="isSvg">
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
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { iconIdentityProps, iconIdentityEmits } from './types'
import { useIconIdentity } from './use-icon-identity'

defineOptions({
  name: 'MapgisUiIconIdentity'
})

const props = defineProps(iconIdentityProps)
const emit = defineEmits(iconIdentityEmits)

const ns = useNamespace('ui-icon-identity')

const { isMapgisIconfont, isSvg, isBase64 } = useIconIdentity(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
