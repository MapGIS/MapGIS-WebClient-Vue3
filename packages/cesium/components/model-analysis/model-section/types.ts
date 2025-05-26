import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum SectionDirectionEnum {
  Horizontal,
  Vertical
}

export const modelSectionProps = {}

export const modelSectionEmits = {}

export type ModelSectionProps = ExtractPropTypes<typeof modelSectionProps>
export type ModelSectionEmits = typeof modelSectionEmits
