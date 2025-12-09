<template>
  <div :class="[ns.b()]">
    <span
      :class="[ns.e('indicator'), ns.em('indicator', direction), ghost && ns.em('indicator', 'ghost')]"
      :style="{ 'z-index': zIndex }"
      @click="handleClick"
    >
      <mapgis-ui-iconfont :type="iconType" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { collapseButtonProps, collapseButtonEmits } from './types'
import { useCollapseButton } from './use-collapse-button'

defineOptions({
  name: 'MapgisUiCollapseButton'
})

const props = defineProps(collapseButtonProps)
const emit = defineEmits(collapseButtonEmits)

const ns = useNamespace('ui-collapse-button')

const { iconType, handleClick } = useCollapseButton(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
