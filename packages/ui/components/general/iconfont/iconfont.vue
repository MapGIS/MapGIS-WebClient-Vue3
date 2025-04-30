<template>
  <i :class="[ns.b()]">
    <svg fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <use :xlink:href="`#${type}`"></use>
    </svg>
  </i>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { iconfontProps, iconfontEmits } from './types'
import { useIconfont } from './use-iconfont'

defineOptions({
  name: 'MapgisUiIconfont'
})

const props = defineProps(iconfontProps)
const emit = defineEmits(iconfontEmits)

const ns = useNamespace('ui-iconfont')

const {} = useIconfont(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
