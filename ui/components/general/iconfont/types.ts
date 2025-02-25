import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const iconfontProps = {
  type: {
    type: String
  }
}

export const iconfontEmits = {}

export type IconfontProps = ExtractPropTypes<typeof iconfontProps>
export type IconfontEmits = typeof iconfontEmits
