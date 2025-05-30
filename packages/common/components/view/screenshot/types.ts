import { isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum ScreenshotPictureFormat {
  TIFF = 'tiff',
  PNG = 'png',
  BMP = 'bmp',
  GIF = 'gif',
  JPG = 'jpg',
  ICO = 'ico',
  PDF = 'pdf'
}

export const screenshotProps = {
  /**
   * @description 图片格式，支持tiff、bmp、png、gif、jpg、ico、pdf格式
   */
  format: {
    type: String,
    default: ScreenshotPictureFormat.PNG,
    validator(v) {
      return Object.keys(ScreenshotPictureFormat)
        .map(k => ScreenshotPictureFormat[k])
        .includes(v)
    }
  },
  /**
   * @description 图片文件名
   */
  filename: {
    type: String,
    default: 'screenshotFile'
  },
  /**
   * @description pdf中图片宽度
   */
  width: {
    type: Number,
    default: 1920
  },
  /**
   * @description pdf中图片高度
   */
  height: {
    type: Number,
    default: 1080
  }
}

export const screenshotEmits = {
  screenshot: value => isString(value)
}

export type ScreenshotProps = ExtractPropTypes<typeof screenshotProps>
export type ScreenshotEmits = typeof screenshotEmits
