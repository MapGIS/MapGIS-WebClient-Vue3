<template>
  <div class="export-file-modal-preview">
    <a-button type="primary" @click="handleExport">{{ title }}</a-button>
    <mapgis-ui-export-file-modal
      :visible="visible"
      :title="title"
      :fileTypes="exportFileTypes"
      :fileName="exportOptions.exportFileName"
      :fileType="exportOptions.exportFileType"
      @cancel="handleExportCancel"
      @ok="handleExportOk"
    >
    </mapgis-ui-export-file-modal>
    <br />
    <br />
    <div>文件名称：{{ exportOptions.exportFileName }}</div>
    <br />
    <div>文件类型：{{ exportOptions.exportFileType }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const title = ref('导出标注')
const visible = ref(false)
const exportOptions = reactive({
  exportFileName: '',
  exportFileType: 'Shapefile'
})
const exportFileTypes = ref(['Shapefile', 'MapGIS 6x', 'Excel'])

function handleExport() {
  visible.value = true
}
function handleExportOk({ fileName, fileType }) {
  exportOptions.exportFileName = fileName
  exportOptions.exportFileType = fileType
  visible.value = false
}

function handleExportCancel() {
  visible.value = false
}
</script>

<style></style>
