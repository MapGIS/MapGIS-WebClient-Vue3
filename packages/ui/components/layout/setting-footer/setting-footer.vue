<template>
  <div :class="[ns.b(), divider && ns.m('divider')]">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { settingFooterProps, settingFooterEmits } from './types'
import { useSettingFooter } from './use-setting-footer'

defineOptions({
  name: 'MapgisUiSettingFooter'
})

const props = defineProps(settingFooterProps)
const emit = defineEmits(settingFooterEmits)

const ns = useNamespace('ui-setting-footer')

const {} = useSettingFooter(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
