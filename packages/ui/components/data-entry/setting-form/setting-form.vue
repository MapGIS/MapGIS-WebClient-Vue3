<template>
  <a-form
    ref="formRef"
    :class="[
      ns.b(),
      compact && ns.m('compact'),
      size && ns.m(`${size}`),
      noLastMarginBottom && ns.m('no-last-margin-bottom'),
      wrapperAlign === 'left' && ns.m('wrapper-align-left'),
      wrapperAlign === 'right' && ns.m('wrapper-align-right'),
      isFiexedWrapper && ns.m('fixed-wrapper')
    ]"
    v-bind="$attrs"
    :labelCol="formItemLayout.labelCol"
    :wrapperCol="formItemLayout.wrapperCol"
    :hideRequiredMark="hideRequiredMark"
    :labelAlign="labelAlign"
    :layout="layout"
    :colon="colon"
  >
    <slot />
  </a-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { settingFormProps, settingFormEmits } from './types'
import { useSettingForm } from './use-setting-form'

defineOptions({
  name: 'MapgisUiSettingForm',
  inheritAttrs: false
})

const props = defineProps(settingFormProps)
const emit = defineEmits(settingFormEmits)

const ns = useNamespace('ui-setting-form')

const formRef = ref(null)

const {
  formItemLayout,
  isFiexedWrapper,
  // 方法
  clearValidate,
  resetFields,
  scrollToField,
  validate,
  validateFields
} = useSettingForm(props, emit, formRef)

defineExpose({
  clearValidate,
  resetFields,
  scrollToField,
  validate,
  validateFields
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
