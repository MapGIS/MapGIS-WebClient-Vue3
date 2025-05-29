import type { ExtractPropTypes, PropType } from 'vue'

export enum ZoomTypeEnum {
  ZoomIn,
  ZoomOut,
  ZoomReset
}

export const zoomProps = {}

export const zoomEmits = {}

export type ZoomProps = ExtractPropTypes<typeof zoomProps>
export type ZoomEmits = typeof zoomEmits
