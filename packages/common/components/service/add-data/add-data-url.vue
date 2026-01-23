<template>
  <div :class="[ns.b()]">
    <mapgis-service-select
      :serviceRootUrl="serviceRootUrl"
      :serviceRootToken="serviceRootToken"
      :serviceType="serviceType"
      :showMode="showMode"
      :supportThirdPartyServices="supportThirdPartyServices"
      :dropdownWidth="dropdownWidth"
      @serviceChange="handleServiceChange"
    >
      <a-form-item label="服务名称" v-if="serviceInfo">
        <a-input v-model:value="serviceInfo.suggestServiceName" :title="serviceInfo.suggestServiceName"></a-input>
      </a-form-item>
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

const { enabledAddData, serviceInfo, showMode, handleServiceChange, handleAddData } = useAddDataUrl(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
