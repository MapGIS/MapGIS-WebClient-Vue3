import {} from '@mapgis/webClient-vue3-ui-utils'
import type { ExtractPropTypes } from 'vue'

export const layerAttributeProps = {
  /**
   * @description 图层ID
   * @type String | Number
   */
  layerId: {
    type: [String, Number]
  },
  /**
   * @description 子图层ID
   * @type String | Number
   */
  sublayerId: {
    type: [String, Number]
  },
  /**
   * @description 图层对象，可以是webclient-common库的图层对象或者子图层对象
   * @type zondy.layer.Layer | zondy.layer.Sublayer
   */
  layer: {
    type: Object
  }
}

export const layerAttributeCollapseIconProps = {
  /**
   * @description 配置对象
   * @type Object
   */
  config: {
    type: Object,
    default: null
  }
}

export const layerAttributeEmits = {
  /**
   * @description 编辑面板关闭事件
   * @type closed
   */
  closed: (payload: {}) => payload,
  /**
   * @description 打开模型变换面板事件
   * @type openModelTransformPanel
   */
  openModelTransformPanel: (payload: {}) => payload
}

export type LayerAttributeProps = ExtractPropTypes<typeof layerAttributeProps>
export type LayerAttributeCollapseIconProps = ExtractPropTypes<typeof layerAttributeCollapseIconProps>
export type LayerAttributeEmits = typeof layerAttributeEmits

export enum LayerAttributeType {
  label = 'label',
  select = 'select',
  tileInfo = 'tileInfo',
  spatialReference = 'spatialReference',
  token = 'token',
  headers = 'headers',
  elevationInfo = 'elevationInfo',
  extent = 'extent',
  subDomains = 'subDomains',
  bandIds = 'bandIds',
  serviceRasterInfo = 'serviceRasterInfo',
  imageSize = 'imageSize',
  boolean = 'boolean',
  replaceStyleURL = 'replaceStyleURL',
  imageMaxSize = 'imageMaxSize',
  opacity = 'opacity',
  scale = 'scale',
  outFields = 'outFields',
  extendProps = 'extendProps',
  extensionOptions = 'extensionOptions',
  activeLayer = 'activeLayer',
  modelSetting = 'modelSetting',
  button = 'button'
}

export enum LayerAttributeTitle {
  id = '图层ID',
  title = '图层名称',
  description = '图层描述',
  copyright = '版权信息',
  type = '图层类型',
  visible = '图层显隐',
  opacity = '透明度',
  scale = '可见比例尺',
  url = '服务基地址',
  httpMethod = '请求方式',
  headers = '请求头',
  tileInfo = '瓦片信息',
  clippingArea = '客户端裁剪',
  spatialReference = '参照系',
  token = 'Token设置',
  elevationInfo = '高程模式',
  scene = '激活的场景',
  activeLayer = '激活的图层',
  gdbp = 'GDBP数据源',
  renderMode = '渲染模式',
  imageFormat = '图片格式',
  imageSize = '图片宽高',
  imageMaxSize = '图片最大宽高',
  imageTransparency = '图片背景透明',
  isAntialiasing = '图片抗锯齿',
  extent = '图层范围',
  tileSliceType = '瓦片切片方式',
  subDomains = '子域名',
  replaceStyleURL = '基地址替换',
  bandIds = '波段号',
  interpolation = '重采样方式',
  rasterFunction = '数据渲染规则',
  serviceRasterInfo = '栅格信息',
  tileMatrixSetId = '瓦片集ID',
  supportArc3 = '解析弧段',
  maxFrameSize = '最大网格大小',
  originPoint = '网格划分原点',
  beginLevel = '开始级别',
  endLevel = '结束级别',
  layerIndex = '图层索引',
  clientId = '客户端ID',
  requestVertexNormals = '地形法向量',
  outFields = '返回字段',
  extendProps = '额外属性',
  extensionOptions = '额外初始化参数',
  modelSetting = '模型设置',
  modelTransform = '模型变换'
}
