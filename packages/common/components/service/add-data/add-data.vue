<template>
  <a-tabs :animated="false" :class="[ns.b()]" :default-active-key="defaultActiveKey">
    <!-- 允许在 URL 面板之前添加面板 -->
    <slot name="beforeUrlTabs"></slot>
    <!-- 默认 URL 面板 -->
    <a-tab-pane key="url" tab="通过URL添加" :class="ns.e('url')" v-if="!$slots.default">
      <AddDataUrl
        :serviceRootUrl="serviceRootUrl"
        :serviceRootToken="serviceRootToken"
        :serviceType="serviceType"
        :showMode="showMode"
        :supportThirdPartyServices="supportThirdPartyServices"
        :dropdownWidth="dropdownWidth"
        @add="emit('add', $event)"
      >
      </AddDataUrl>
    </a-tab-pane>
    <!-- 允许用户完全替换默认内容 -->
    <slot v-if="$slots.default"></slot>
    <!-- 允许在 URL 面板之后添加面板 -->
    <slot name="afterUrlTabs"></slot>
  </a-tabs>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { addDataProps, addDataEmits } from './types'
import { useAddData } from './use-add-data'
import AddDataUrl from './add-data-url.vue'

defineOptions({
  name: 'MapgisAddData'
})

const props = defineProps(addDataProps)
const emit = defineEmits(addDataEmits)

const ns = useNamespace('add-data')

const {} = useAddData(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
