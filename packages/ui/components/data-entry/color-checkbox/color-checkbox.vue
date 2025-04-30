<template>
  <div :class="[ns.b()]" :style="{ backgroundColor: color }" @click="toggle">
    <div v-if="sChecked">
      <mapgis-ui-iconfont type="mapgis-check" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { colorCheckboxProps, colorCheckboxEmits } from './types'
import { useColorCheckbox } from './use-color-checkbox'

defineOptions({
  name: 'MapgisUiColorCheckbox'
})

const props = defineProps(colorCheckboxProps)
const emit = defineEmits(colorCheckboxEmits)

const ns = useNamespace('ui-color-checkbox')

const { sChecked, toggle } = useColorCheckbox(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
