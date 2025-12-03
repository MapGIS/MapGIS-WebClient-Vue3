import type { ExtractPropTypes } from 'vue'
import { LayerType } from '@mapgis/webclient-common'

interface ProtocolTypeEnum {
  label: String
  serviceType: String
  layerType: LayerType
}

// 服务协议类别枚举
export const ProtocolType: { [key: string]: ProtocolTypeEnum } = {
  // IGServer REST地图服务，包括瓦片服务接口
  IGSRestMap: { label: 'MapGIS地图服务', serviceType: 'MapServer', layerType: LayerType.IGSMapImage },
  // IGServer REST栅格瓦片服务，仅支持通过瓦片文件或mongo发布的形式
  IGSRestTile: { label: 'MapGIS瓦片服务', serviceType: 'TileServer', layerType: LayerType.IGSTile },
  // IGServer REST要素服务
  IGSRestFeature: { label: 'MapGIS要素服务', serviceType: 'FeatureServer', layerType: LayerType.IGSFeature },
  // IGServer REST矢量瓦片服务
  IGSRestVectorTile: {
    label: 'MapGIS矢量瓦片服务',
    serviceType: 'VectorTileServer',
    layerType: LayerType.IGSVectorTile
  },
  // IGServer REST场景服务
  IGSRestScene: { label: 'MapGIS场景服务', serviceType: 'SceneServer', layerType: LayerType.IGSScene },
  // IGServer REST三维缓存服务
  IGSRestM3D: { label: 'M3D模型缓存服务', serviceType: 'M3dServer', layerType: LayerType.M3DModelCache },
  // IGServer REST影像服务
  IGSRestImage: { label: 'MapGIS影像服务', serviceType: 'ImageServer', layerType: LayerType.IGSMapImage },
  // IGServer REST地形服务
  IGSRestTerrain: { label: 'MapGIS地形服务', serviceType: 'TerrainServer', layerType: LayerType.terrain },
  // OGC服务类别
  WMS: { label: 'OGC WMS服务', serviceType: 'WMSServer', layerType: LayerType.WMS },
  WFS: { label: 'OGC WFS服务', serviceType: 'WFSServer', layerType: LayerType.WFS },
  WMTS: { label: 'OGC WMTS服务', serviceType: 'WMTSServer', layerType: LayerType.WMTS },
  // ArcGIS Rest地图服务协议
  ArcGISRestMapServer: {
    label: 'ArcGIS地图服务',
    serviceType: 'arcgis/MapServer',
    layerType: LayerType.ArcGISMapImage
  },
  // ArcGIS Rest矢量瓦片服务
  ArcGISRestVectorTileServer: {
    label: 'ArcGIS矢量瓦片服务',
    serviceType: 'arcgis/VectorTileServer',
    layerType: LayerType.IGSVectorTile
  },
  // IGServer REST 3D Tiles服务
  IGSRest3DTiles: { label: '3D Tiles服务', serviceType: '3DTilesServer', layerType: LayerType.cesium3DTilesModelCache }
}

export const serviceSelectProps = {
  /**
   * @description 根目录服务地址
   */
  rootServerUrl: {
    type: String,
    default: null
  },
  /**
   * @description 请求头参数
   */
  headers: {
    type: Object,
    default: null
  },
  /**
   * @description tokenKey
   */
  tokenKey: {
    type: String,
    default: null
  },
  /**
   * @description tokenValue
   */
  tokenValue: {
    type: String,
    default: null
  },
  /**
   * @description 服务类型
   */
  serviceType: {
    type: String,
    default: null
  },
  /**
   * @description 图层类型
   */
  layerType: {
    type: String,
    default: null
  },
  /**
   * @description 服务名关键字
   */
  serviceNameKey: {
    type: String,
    default: null
  },
  /**
   * @description 最大显示的选择树节点标题长度
   */
  maxTagTextLength: {
    type: Number,
    default: 20
  },
  /**
   * @description 选择器下拉框最大高度，单位像素
   */
  dropdownMaxHeight: {
    type: Number,
    default: 300
  },
  /**
   * @description 选择器下拉框宽度，单位像素
   */
  dropdownWidth: {
    type: Number,
    default: null
  }
}

export const serviceSelectEmits = {
  change: (value: {}) => value
}
export type ServiceSelectProps = ExtractPropTypes<typeof serviceSelectProps>
export type ServiceSelectEmits = typeof serviceSelectEmits
