import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum ZoomTypeEnum {
  ZoomIn,
  ZoomOut,
  ZoomReset
}

export const zoomProps = {}

export const zoomEmits = {}

export type ZoomProps = ExtractPropTypes<typeof zoomProps>
export type ZoomEmits = typeof zoomEmits
