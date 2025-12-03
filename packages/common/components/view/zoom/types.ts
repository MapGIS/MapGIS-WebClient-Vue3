import {} from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum ZoomTypeEnum {
  ZoomIn,
  ZoomOut
}

export const zoomProps = {
  /**
   * @description 是否开启级别吸附，当前只对mapboxgl引擎有效，默认关闭，开启后，放大缩小滚轮，都会确保缩放级别为整数
   */
  enableZoomSnap: {
    type: Boolean,
    default: false
  }
}

export const zoomEmits = {}

export type ZoomProps = ExtractPropTypes<typeof zoomProps>
export type ZoomEmits = typeof zoomEmits
