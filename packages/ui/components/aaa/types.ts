import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const aaaTypes = ['primary', 'success', 'warning', 'danger', 'info'] as const

export const aaaProps = {
  /**
   * @description aaa type
   */
  type: {
    type: String,
    values: aaaTypes,
    default: 'primary'
  }
}

export const aaaEmits = {
  click: (evt: MouseEvent) => evt instanceof MouseEvent
}

export type AaaProps = ExtractPropTypes<typeof aaaProps>
export type AaaEmits = typeof aaaEmits

export type AaaType = AaaProps['type']
