import { isString } from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const exportFileModalProps = {
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '导出文件'
  },
  fileTypes: {
    type: Array,
    default: () => []
  },
  fileName: {
    type: String,
    default: ''
  },
  fileType: {
    type: String,
    default: ''
  }
}

export const exportFileModalEmits = {
  ok: ({ fileName, fileType }: { fileName: string; fileType: string }) => isString(fileName) && isString(fileType),
  cancel: () => true
}

export type ExportFileModalProps = ExtractPropTypes<typeof exportFileModalProps>
export type ExportFileModalEmits = typeof exportFileModalEmits
