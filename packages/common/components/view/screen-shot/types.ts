import { isString } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export enum PictureFormat {
  TIFF = 'tiff',
  PNG = 'png',
  BMP = 'bmp',
  GIF = 'gif',
  JPG = 'jpg',
  ICO = 'ico',
  PDF = 'pdf'
}

export const screenShotProps = {
  /**
   * @description 图片格式，支持tiff，bmp，png，gif，jpg，ico，pdf格式
   */
  format: {
    type: String,
    default: PictureFormat.PNG
  },
  /**
   * @description 下载文件名
   */
  filename: {
    type: String,
    default: 'screenshotFile'
  },
  /**
   * @description 下载pdf的宽度
   */
  width: {
    type: Number,
    default: 1920
  },
  /**
   * @description 下载pdf的高度度
   */
  height: {
    type: Number,
    default: 1080
  }
}

export const screenShotEmits = {
  screenshot: value => isString(value)
}

export type ScreenShotProps = ExtractPropTypes<typeof screenShotProps>
export type ScreenShotEmits = typeof screenShotEmits
