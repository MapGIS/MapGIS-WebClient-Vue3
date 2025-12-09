<template>
  <a-modal
    :class="[ns.b()]"
    :open="visible"
    :title="title"
    :width="360"
    :mask="false"
    :okText="okText"
    :cancelText="cancelText"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-form ref="formRef" :model="formState" layout="vertical" :rules="rules">
      <a-form-item label="文件名称" name="fileName">
        <a-input v-model:value="formState.fileName"> </a-input>
      </a-form-item>
      <a-form-item label="文件类型" name="fileType">
        <a-select v-model:value="formState.fileType" style="width: 100%" :disabled="fileTypes.length < 1">
          <a-select-option v-for="item in fileTypes" :key="item">
            {{ item }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { exportFileModalProps, exportFileModalEmits } from './types'
import { useExportFileModal } from './use-export-file-modal'

defineOptions({
  name: 'MapgisUiExportFileModal'
})

const props = defineProps(exportFileModalProps)
const emit = defineEmits(exportFileModalEmits)

const ns = useNamespace('ui-export-file-modal')

const formRef = ref()

const { formState, rules, handleCancel, handleOk } = useExportFileModal(props, emit, formRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
