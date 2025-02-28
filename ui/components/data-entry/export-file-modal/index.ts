import { withInstall } from '@mapgis/webclient-vue-ui-utils'
import ExportFileModal from './export-file-modal.vue'

export default withInstall(ExportFileModal)

export * from './types'
export * from './use-export-file-modal'
export type { ExportFileModalInstance } from './instance'
