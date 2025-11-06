import { Layer, defaultValue } from '@mapgis/webclient-common'

class CustomCZMLLayer extends Layer {
  id: string
  url: any
  type: string
  loadStatus: any
  loaded: boolean
  constructor(options) {
    super(options)
    options = defaultValue(options, {})
    /**
     * 请求地址
     * @member {String} CZMLLayer.prototype.url
     */
    this.url = defaultValue(options.url, '')
    /**
     * 自定义图层类型
     * @member {String} CZMLLayer.prototype.customLayerType
     */
    this.type = 'czml'
  }

  /**
   * 销毁图层<a id='destroy'></a>
   */
  destroy() {}
}

export default CustomCZMLLayer
