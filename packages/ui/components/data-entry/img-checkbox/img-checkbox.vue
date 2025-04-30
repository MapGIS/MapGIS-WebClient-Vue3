<template>
  <a-tooltip :title="title" :overlayStyle="{ zIndex: 2001 }">
    <div :class="[ns.b()]" @click="toggle">
      <img :src="img" />
      <div v-if="sChecked" :class="ns.e('check-item')">
        <mapgis-ui-iconfont type="mapgis-check" />
      </div>
    </div>
  </a-tooltip>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { imgCheckboxProps, imgCheckboxEmits } from './types'
import { useImgCheckbox } from './use-img-checkbox'

defineOptions({
  name: 'MapgisUiImgCheckbox'
})

const props = defineProps(imgCheckboxProps)
const emit = defineEmits(imgCheckboxEmits)

const ns = useNamespace('ui-img-checkbox')

const { sChecked, toggle } = useImgCheckbox(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
