<template>
  <div :class="[ns.b()]">
    <mapgis-service-select
      :serviceRootUrl="serviceRootUrl"
      :serviceRootToken="serviceRootToken"
      :showMode="showMode"
      :supportThirdPartyServices="supportThirdPartyServices"
      :dropdownWidth="dropdownWidth"
      @serviceChange="handleServiceChange"
    >
    </mapgis-service-select>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" :disabled="!enabledAddData" @click="handleAddData">添加</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { addDataUrlProps, addDataUrlEmits } from './types'
import { useAddDataUrl } from './use-add-data-url'

defineOptions({
  name: 'MapgisAddDataUrl'
})

const props = defineProps(addDataUrlProps)
const emit = defineEmits(addDataUrlEmits)

const ns = useNamespace('add-data-url')

const { enabledAddData, handleServiceChange, handleAddData } = useAddDataUrl(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
