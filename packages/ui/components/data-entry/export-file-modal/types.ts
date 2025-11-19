import { isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const exportFileModalProps = {
  /**
   * @description 对话框是否可见
   */
  visible: {
    type: Boolean,
    default: false
  },
  /**
   * @description 标题
   */
  title: {
    type: String,
    default: ''
  },
  /**
   * @description 可选择的导出文件类型，形如['type1', 'type2']
   */
  fileTypes: {
    type: Array,
    default: () => []
  },
  /**
   * @description 默认的导出文件名
   */
  fileName: {
    type: String,
    default: ''
  },
  /**
   * @description 默认的导出文件类型
   */
  fileType: {
    type: String,
    default: ''
  },
  /**
   * @description ok按钮文本
   */
  okText: {
    type: String,
    default: '确定'
  },
  /**
   * @description cancel按钮文本
   */
  cancelText: {
    type: String,
    default: '取消'
  }
}

export const exportFileModalEmits = {
  ok: ({ fileName, fileType }: { fileName: string; fileType: string }) => isString(fileName) && isString(fileType),
  cancel: () => true
}

export type ExportFileModalProps = ExtractPropTypes<typeof exportFileModalProps>
export type ExportFileModalEmits = typeof exportFileModalEmits
