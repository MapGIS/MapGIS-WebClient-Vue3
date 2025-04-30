import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const iconIdentityProps = {
  /**
   * @description 图标内容。支持以"mapgis-"开头的 MapGIS字体图标、支持以"<svg"开头的 SVG 图标、支持以"data:image"开头的 Base64 编码的图标、支持 URL 形式的图标
   */
  icon: { type: String, required: true },
  /**
   * @description 图标宽度
   */
  width: { type: Number, default: 32 },
  /**
   * @description 图标高度
   */
  height: { type: Number, default: 32 }
}

export const iconIdentityEmits = {}

export type IconIdentityProps = ExtractPropTypes<typeof iconIdentityProps>
export type IconIdentityEmits = typeof iconIdentityEmits
