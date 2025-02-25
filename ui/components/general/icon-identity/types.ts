import {} from '@mapgis/webclient-vue-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const iconIdentityProps = {
  icon: { type: String, default: '' },
  width: { type: Number, default: 32 },
  height: { type: Number, default: 32 }
}

export const iconIdentityEmits = {}

export type IconIdentityProps = ExtractPropTypes<typeof iconIdentityProps>
export type IconIdentityEmits = typeof iconIdentityEmits
