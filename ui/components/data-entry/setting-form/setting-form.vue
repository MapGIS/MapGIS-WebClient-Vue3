<template>
  <a-form
    :class="[
      ns.b(),
      compact && ns.m('compact'),
      size && ns.m(`${size}`),
      noLastMarginBottom && ns.m('no-last-margin-bottom'),
      wrapperAlign === 'left' && ns.m('wrapper-align-left'),
      wrapperAlign === 'right' && ns.m('wrapper-align-right'),
      isFiexedWrapper && ns.m('fixed-wrapper')
    ]"
    :form="form"
    v-bind="formItemLayout"
    :hideRequiredMark="hideRequiredMark"
    :labelAlign="labelAlign"
    :layout="layout"
    :colon="colon"
    @submit="$emit('submit', $event)"
  >
    <slot />
  </a-form>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { settingFormProps, settingFormEmits } from './types'
import { useSettingForm } from './use-setting-form'

defineOptions({
  name: 'MapgisUiSettingForm'
})

const props = defineProps(settingFormProps)
const emit = defineEmits(settingFormEmits)

const ns = useNamespace('ui-setting-form')

const { formItemLayout, isFiexedWrapper } = useSettingForm(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
