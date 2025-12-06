<template>
  <a-tabs :animated="false" :class="[ns.b()]" default-active-key="url">
    <a-tab-pane key="url" tab="通过URL添加" :class="ns.e('url')">
      <AddDataUrl
        :serviceRootUrl="serviceRootUrl"
        :serviceRootToken="serviceRootToken"
        :showMode="showMode"
        :supportThirdPartyServices="supportThirdPartyServices"
        :dropdownWidth="dropdownWidth"
        @add="emit('add', $event)"
      >
      </AddDataUrl>
    </a-tab-pane>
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
