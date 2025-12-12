import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const addDataBaseProps = {
  /**
   * @description 服务根地址，形如：http(s)://<server>:<port>/igs/rest/services
   */
  serviceRootUrl: {
    type: String
  },
  /**
   * @description 服务根令牌
   */
  serviceRootToken: {
    type: String
  },
  /**
   * @description 服务类型，来自于@mapgis/webclient-common中LayerType的常量值
   */
  serviceType: {
    type: String
  },
  /**
   * @description 服务类型显示模式，可取值2D、3D、all
   */
  showMode: {
    type: String,
    default: 'all',
    validator: v => ['2D', '3D', 'all'].includes(v)
  },
  /**
   * @description 是否支持第三方服务，第三方服务无法从服务器选择，只能输入，默认为true
   */
  supportThirdPartyServices: {
    type: Boolean,
    default: true
  },
  /**
   * @description 服务选择下拉框宽度，单位像素
   */
  dropdownWidth: {
    type: Number
  }
}

export const addDataBaseEmits = {
  add: ({ layerOptions, layer }) => isObject(layerOptions) && isObject(layer)
}

export const addDataProps = {
  ...addDataBaseProps,
  /**
   * @description 默认激活的标签页key
   */
  defaultActiveKey: {
    type: String,
    default: 'url'
  }
}

export const addDataEmits = {
  ...addDataBaseEmits
}

export type AddDataProps = ExtractPropTypes<typeof addDataProps>
export type AddDataEmits = typeof addDataEmits

export const addDataUrlProps = {
  ...addDataBaseProps
}

export const addDataUrlEmits = {
  ...addDataBaseEmits
}

export type AddDataUrlProps = ExtractPropTypes<typeof addDataUrlProps>
export type AddDataUrlEmits = typeof addDataUrlEmits
