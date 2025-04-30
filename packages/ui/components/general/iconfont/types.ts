import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const iconfontProps = {
  /**
   * @description 图标类型。遵循 MapGIS Iconfont 图标的命名规范，以 "mapgis-"开头
   */
  type: {
    type: String
  }
}

export const iconfontEmits = {}

export type IconfontProps = ExtractPropTypes<typeof iconfontProps>
export type IconfontEmits = typeof iconfontEmits
