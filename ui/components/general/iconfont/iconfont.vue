<template>
  <i :class="[ns.b()]">
    <svg fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <use :xlink:href="`#${type}`"></use>
    </svg>
  </i>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { iconfontProps, iconfontEmits } from './types'
import { useIconfont } from './use-iconfont'

defineOptions({
  name: 'MapgisUiIconfont'
})

const props = defineProps(iconfontProps)
const emit = defineEmits(iconfontEmits)

const ns = useNamespace('iconfont', ref('mapgis-ui'))

const {} = useIconfont(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
