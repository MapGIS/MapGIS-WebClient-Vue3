import { isObject } from '@mapgis/webclient-vue3-ui-utils'
import type { PropType, ExtractPropTypes } from 'vue'
import { zondy } from '@mapgis/webclient-common'

const { LayerType } = zondy.enum

// 服务类型项
export interface ServiceTypeItem {
  type: string // LayerType，来自于@mapgis/webclient-common
  label: string // 服务类型名称
  template: string // 服务地址模板
  protocol?: string // 服务协议类型
  originalServiceType?: string // 原始服务类型
  '2D': boolean // 是否支持2D
  '3D': boolean // 是否支持3D
}

// 服务器支持的服务协议类型列表
export const SupportedServiceProtocolTypes: ServiceTypeItem[] = [
  {
    type: LayerType.IGSMapImage,
    label: 'MapGIS 地图服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/MapServer',
    protocol: 'IGSRestMap',
    originalServiceType: 'MapServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.IGSTile,
    label: 'MapGIS 瓦片服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/TileServer',
    protocol: 'IGSRestTile',
    originalServiceType: 'TileServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.IGSVectorTile,
    label: 'MapGIS 矢量瓦片服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/VectorTileServer',
    protocol: 'IGSRestVectorTile',
    originalServiceType: 'VectorTileServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.IGSFeature,
    label: 'MapGIS 要素服务(需要指定图层ID)',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/FeatureServer/{layerId}',
    protocol: 'IGSRestFeature',
    originalServiceType: 'FeatureServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.IGSImage,
    label: 'MapGIS 影像服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/ImageServer',
    protocol: 'IGSRestImage',
    originalServiceType: 'ImageServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.WMS,
    label: 'OGC WMS',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/WMSServer或者WMS标准格式',
    protocol: 'WMS',
    originalServiceType: 'WMSServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.WMTS,
    label: 'OGC WMTS',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/WMTSServer或者WMTS标准格式',
    protocol: 'WMTS',
    originalServiceType: 'WMTSServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.WFS,
    label: 'OGC WFS',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/WFSServer或者WFS标准格式',
    protocol: 'WFS',
    originalServiceType: 'WFSServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.ArcGISMapImage,
    label: 'ArcGIS 地图服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/arcgis/MapServer或者ArcGIS MapServer标准格式',
    protocol: 'ArcGISRestMapServer',
    originalServiceType: 'arcgis/MapServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.ArcGISVectorTile,
    label: 'ArcGIS 矢量瓦片服务',
    template:
      'http(s)://<server>:<port>/igs/rest/services/<serviceName>/arcgis/VectorTileServer或者ArcGIS VectorTileServer标准格式',
    protocol: 'ArcGISRestVectorTileServer',
    originalServiceType: 'arcgis/VectorTileServer',
    '2D': true,
    '3D': true
  },
  {
    type: LayerType.IGSScene,
    label: 'MapGIS 场景服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/SceneServer',
    protocol: 'IGSRestScene',
    originalServiceType: 'SceneServer',
    '2D': false,
    '3D': true
  },
  {
    type: LayerType.M3DModelCache,
    label: 'M3D 模型缓存服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/M3dServer或M3D根描述文件URL(.mcj)',
    protocol: 'IGSRestM3D',
    originalServiceType: 'M3dServer',
    '2D': false,
    '3D': true
  },
  {
    type: LayerType.cesium3DTilesModelCache,
    label: '3D Tiles 服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/3DTilesServer或者3D Tiles服务标准格式',
    protocol: 'IGSRest3DTiles',
    originalServiceType: '3DTilesServer',
    '2D': false,
    '3D': true
  },
  {
    type: LayerType.terrain,
    label: '地形缓存服务',
    template: 'http(s)://<server>:<port>/igs/rest/services/<serviceName>/TerrainServer或者地形缓存服务标准格式',
    protocol: 'IGSRestTerrain',
    originalServiceType: 'TerrainServer',
    '2D': false,
    '3D': true
  }
]

// 三方类型列表
export const ThirdPartyServiceTypes: ServiceTypeItem[] = [
  {
    type: LayerType.GeoJSON,
    label: 'GeoJSON 服务',
    template: 'http(s)://<server>:<port>/<path>/*.geojson或其他返回GeoJSON的URL',
    '2D': true,
    '3D': true
  }
]

export const serviceSelectProps = {
  /**
   * @description 默认的支持协议的服务类型列表
   */
  defaultSupportedServiceProtocolTypes: {
    type: Array as PropType<ServiceTypeItem[]>,
    default: () => SupportedServiceProtocolTypes
  },
  /**
   * @description 默认的三方服务类型列表
   */
  defaultThirdPartyServiceTypes: {
    type: Array as PropType<ServiceTypeItem[]>,
    default: () => ThirdPartyServiceTypes
  },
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
   * @description 服务地址
   */
  serviceUrl: {
    type: String
  },
  /**
   * @description 令牌字段名
   */
  tokenKey: {
    type: String
  },
  /**
   * @description 令牌值
   */
  tokenValue: {
    type: String
  },
  /**
   * @description 令牌位置，可取值url（查询参数）、header（请求头）
   */
  tokenAttachType: {
    type: String,
    default: 'url'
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
   * @description 是否支持第三方服务，第三方服务无法从服务器选择，只能输入
   */
  supportThirdPartyServices: {
    type: Boolean,
    default: false
  },
  /**
   * @description 服务选择下拉框宽度，单位像素
   */
  dropdownWidth: {
    type: Number
  }
}

export const serviceSelectEmits = {
  serviceChange: (serviceInfo: {
    serviceRootUrl
    serviceRootToken
    serviceType
    serviceUrl
    tokenKey
    tokenValue
    tokenAttachType
    suggestServiceName
    isServiceUrlValid
  }) => isObject(serviceInfo)
}

export type ServiceSelectProps = ExtractPropTypes<typeof serviceSelectProps>
export type ServiceSelectEmits = typeof serviceSelectEmits
