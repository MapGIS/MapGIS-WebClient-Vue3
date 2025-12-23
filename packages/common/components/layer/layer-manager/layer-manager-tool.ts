import type { LayerOperation } from './types'
import { LayerOperationType, LayerShowMode } from './types'

/**
 * 默认的图层操作集合
 */
const defaultLayerOperationSet = {
  GroupLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSMapImageLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSMapImageSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.layerStyle,
      LayerOperationType.divider,
      LayerOperationType.query,
      LayerOperationType.table,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {},
    supportedOriginLayerTypes: {
      layerStyle: 'SFeature',
      query: 'SFeature',
      table: 'SFeature'
    }
  },
  ArcGISMapImageLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  ArcGISMapImageSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.query,
      LayerOperationType.table,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {},
    supportedOriginLayerTypes: {
      query: 'Feature Layer',
      table: 'Feature Layer'
    }
  },
  IGSTileLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  ArcGISTileLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  WebTileLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSVectorTileLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSVectorTileSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  ArcGISVectorTileLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  /*
   * feat(30586):【图层管理】添加图层时，添加arcgis矢量瓦片服务后目录树中没有该服务
   * 修改说明: 图层管理组件对接ArcGIS矢量瓦片子图层
   * 版权所有: 武汉中地数码科技有限公司
   * 修改人: 杨琨 2025-12-23
   */
  ArcGISVectorTileSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  IGSImageLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  WMTSLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  /*
   * fix(30546): Vue3图层管理组件，对接最新的图层capabilties属性
   * 修改说明: 图层管理组件支持显示WMTS的子图层，支持切换当前激活的子图层，以及切换子图层矩阵集
   * 版权所有: 武汉中地数码科技有限公司
   * 修改人: 杨琨 2025-12-18
   */
  // 此处保留。类型名称要改
  WMTSSubLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  WMSLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  WMSSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  WFSLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSFeatureLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.layerStyle,
      LayerOperationType.labelStyle,
      LayerOperationType.divider,
      LayerOperationType.query,
      LayerOperationType.table,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {
      labelStyle: LayerShowMode.showIn3D
    }
  },
  GraphicsLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  GeoJSONLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.layerStyle,
      LayerOperationType.labelStyle,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {
      labelStyle: LayerShowMode.showIn3D
    }
  },
  IGSSceneLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  IGSSceneSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  IGSSceneM3DCacheSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.modelSetting,
      LayerOperationType.modelStretch,
      LayerOperationType.modelTransform,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  IGSSceneMapRefSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  IGSSceneLabelSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.labelStyle,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  IGSSceneTerrianSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename
    ],
    showModes: {}
  },
  M3DModelCacheLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.modelSetting,
      LayerOperationType.modelStretch,
      LayerOperationType.modelTransform,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  Cesium3DTilesCacheLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  TerrainCacheLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  ISSceneLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  ISSceneSublayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  S3MTilesCacheLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  EchartsLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  MapVLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  KMLLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  KMZLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  DataFlowLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  UnknownLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  MultiChooseLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.zoomTo,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.toTop,
      LayerOperationType.toBottom,
      LayerOperationType.layerRaise,
      LayerOperationType.layerLower,
      LayerOperationType.divider,
      LayerOperationType.delete
    ],
    showModes: {}
  },
  SubLayer: {
    operations: [
      LayerOperationType.visible,
      LayerOperationType.opacity,
      LayerOperationType.divider,
      LayerOperationType.info,
      LayerOperationType.attribute,
      LayerOperationType.divider,
      LayerOperationType.rename,
      LayerOperationType.delete
    ],
    showModes: {}
  }
}

/**
 * 根据图层类型获取在图层操作列表配置中的图层类型字符串
 *
 * @param {String} layerType common的图层类型
 * @param {any} zondy zondy命名空间
 * @return {String} 图层操作中的图层类型字符串
 * */
export const getLayerTypeStringByType = (layerType: string, zondy: any): string => {
  const { LayerType, SubLayerType } = zondy.enum
  switch (layerType) {
    case LayerType.group:
      return 'GroupLayer'
    case LayerType.IGSMapImage:
      return 'IGSMapImageLayer'
    case SubLayerType.IGSMapImageSub:
      return 'IGSMapImageSublayer'
    case LayerType.ArcGISMapImage:
      return 'ArcGISMapImageLayer'
    case SubLayerType.ArcGISMapImageSub:
      return 'ArcGISMapImageSublayer'
    case LayerType.IGSTile:
      return 'IGSTileLayer'
    case LayerType.ArcGISTile:
      return 'ArcGISTileLayer'
    case LayerType.webTile:
      return 'webTile'
    case LayerType.IGSVectorTile:
      return 'IGSVectorTileLayer'
    case SubLayerType.IGSVectorTileSub:
      return 'IGSVectorTileSublayer'
    case LayerType.ArcGISVectorTile:
      return 'ArcGISVectorTileLayer'
    case SubLayerType.ArcGISVectorTileSub:
      return 'ArcGISVectorTileSublayer'
    case LayerType.IGSImage:
      return 'IGSImageLayer'
    case LayerType.WMTS:
      return 'WMTSLayer'
    case LayerType.WMS:
      return 'WMSLayer'
    case SubLayerType.WMSSub:
      return 'WMSSublayer'
    case LayerType.WFS:
      return 'WFSLayer'
    case LayerType.IGSFeature:
      return 'IGSFeatureLayer'
    case LayerType.GeoJSON:
      return 'GeoJSONLayer'
    case LayerType.graphics:
      return 'GraphicsLayer'
    case LayerType.IGSScene:
      return 'IGSSceneLayer'
    case SubLayerType.IGSSceneSub:
      return 'IGSSceneSublayer'
    case SubLayerType.IGSSceneSubM3DCache:
      return 'IGSSceneM3DCacheSublayer'
    case SubLayerType.IGSSceneSubMapRef:
      return 'IGSSceneMapRefSublayer'
    case SubLayerType.IGSSceneSubLabel:
      return 'IGSSceneLabelSublayer'
    case SubLayerType.IGSSceneSubTerrian:
      return 'IGSSceneTerrianSublayer'
    case LayerType.M3DModelCache:
      return 'M3DModelCacheLayer'
    case LayerType.cesium3DTilesModelCache:
      return 'Cesium3DTilesCacheLayer'
    case LayerType.terrain:
      return 'TerrainCacheLayer'
    case LayerType.ISScene:
      return 'ISSceneLayer'
    case SubLayerType.ISSceneSub:
      return 'ISSceneSublayer'
    case LayerType.S3MModelCache:
      return 'S3MTilesCacheLayer'
    case LayerType.ECharts:
      return 'EchartsLayer'
    case LayerType.MapV:
      return 'MapVLayer'
    case LayerType.kml:
      return 'KMLLayer'
    case LayerType.kmz:
      return 'KMZLayer'
    case LayerType.dataFlow:
      return 'DataFlowLayer'
    case LayerType.unknown:
      return 'UnknownLayer'
    case 'multiChooseLayer':
      return 'MultiChooseLayer'
    case SubLayerType.baseSub:
      return 'SubLayer'
    case SubLayerType.WMTSSub:
      return 'WMTSSubLayer'
    default:
      return null
  }
}

/**
 * 根据图层类型字符串获取该类图层操作配置
 *
 * @param {Object} layerOperations 图层操作列表配置
 * @param {String} layerType common的图层类型
 * @param {String} originLayerType common的原始图层类型
 * @param {any} zondy zondy命名空间
 * @return {Array} 图层对应的编辑菜单的配置文件
 * */
export const getLayerOperationConfigByLayerTypeString = (
  layerOperations: object,
  layerType: string,
  originLayerType: string | undefined,
  zondy: any,
  viewState: any
): object => {
  const operations = layerOperations[getLayerTypeStringByType(layerType, zondy)]

  // 需要根据viewState.viewMode对每一个操作中的mode进行过滤拿到符合当前视图模式的操作
  // 对于存在supportedOriginLayerTypes的还需要过滤出支持originLayerType的操作
  return operations
    .filter(operation => {
      if (operation.mode === undefined || operation.mode === LayerShowMode.all) {
        return true
      }
      return operation.mode === viewState.viewMode
    })
    .filter(operation => {
      if (operation.supportedOriginLayerTypes === undefined || operation.supportedOriginLayerTypes === '') {
        return true
      }

      return operation.supportedOriginLayerTypes.split(',').includes(originLayerType)
    })
    .reduce((acc, current, index) => {
      // 如果是第一个元素，或者当前元素的 id 与前一个不同
      if (index === 0 || current.id !== acc[acc.length - 1].id) {
        acc.push(current)
      }
      return acc
    }, [])
}

/**
 * 获取图层操作对应的标签
 
 * @param {LayerOperationType} layerOperationType 图层操作类型
 * @return {String} 操作标签
 * */
export const getLayerOperationLabel = (layerOperationType: LayerOperationType): string => {
  switch (layerOperationType) {
    case LayerOperationType.visible:
      return '图层显隐'
    case LayerOperationType.zoomTo:
      return '缩放至'
    case LayerOperationType.opacity:
      return '透明度'
    case LayerOperationType.info:
      return '图层信息'
    case LayerOperationType.attribute:
      return '图层属性'
    case LayerOperationType.layerStyle:
      return '图层样式'
    case LayerOperationType.labelStyle:
      return '注记样式'
    case LayerOperationType.modelSetting:
      return '模型设置'
    case LayerOperationType.modelStretch:
      return '模型拉伸'
    case LayerOperationType.modelTransform:
      return '模型变换'
    case LayerOperationType.query:
      return '属性查询'
    case LayerOperationType.table:
      return '属性表'
    case LayerOperationType.toTop:
      return '置顶'
    case LayerOperationType.toBottom:
      return '置底'
    case LayerOperationType.layerRaise:
      return '上移一层'
    case LayerOperationType.layerLower:
      return '下移一层'
    case LayerOperationType.rename:
      return '重命名'
    case LayerOperationType.delete:
      return '删除'
    default:
      return ''
  }
}

/**
 * 获取图层操作对应的标签
 
 * @param {LayerOperationType} layerOperationType 图层操作类型
 * @return {String} 操作标签
 * */
export const getLayerOperationTip = (layerOperationType: LayerOperationType): string => {
  switch (layerOperationType) {
    case LayerOperationType.toTop:
      return '在图层树中移动到最顶部，但在显示顺序中位于最底部'
    case LayerOperationType.toBottom:
      return '在图层树中移动到最底部，但在显示顺序中位于最顶部'
    case LayerOperationType.layerRaise:
      return '在图层树中向上移动一层，但在显示顺序中向下移动一层'
    case LayerOperationType.layerLower:
      return '在图层树中向下移动一层，但在显示顺序中向上移动一层'
    default:
      return ''
  }
}

/**
 * 获取图层操作对应的图标
 
 * @param {LayerOperationType} layerOperationType 图层操作类型
 * @return {String} 操作图标
 * */
export const getLayerOperationIcon = (layerOperationType: LayerOperationType): string => {
  switch (layerOperationType) {
    case LayerOperationType.visible:
      return 'mapgis-kejian'
    case LayerOperationType.zoomTo:
      return 'mapgis-navigation'
    case LayerOperationType.opacity:
      return 'mapgis-opacity'
    case LayerOperationType.info:
      return 'mapgis-info'
    case LayerOperationType.attribute:
      return 'mapgis-fenleiguanli'
    case LayerOperationType.layerStyle:
      return 'mapgis-color'
    case LayerOperationType.labelStyle:
      return 'mapgis-font-size'
    case LayerOperationType.modelSetting:
      return 'mapgis-qiuti'
    case LayerOperationType.modelStretch:
      return 'mapgis-yzhousuofang'
    case LayerOperationType.modelTransform:
      return 'mapgis-moveto'
    case LayerOperationType.query:
      return 'mapgis-interation'
    case LayerOperationType.table:
      return 'mapgis-table'
    case LayerOperationType.toTop:
      return 'mapgis-zhiding1'
    case LayerOperationType.toBottom:
      return 'mapgis-zhidi'
    case LayerOperationType.layerRaise:
      return 'mapgis-shangyiyiceng'
    case LayerOperationType.layerLower:
      return 'mapgis-xiayiyiceng1'
    case LayerOperationType.rename:
      return 'mapgis-edit'
    case LayerOperationType.delete:
      return 'mapgis-delete'
    default:
      return ''
  }
}

export const getLayerOperationComponent = (layerOperationType: LayerOperationType): string => {
  switch (layerOperationType) {
    case LayerOperationType.info:
      return 'MapgisLayerInfo'
    case LayerOperationType.attribute:
      return 'MapgisLayerAttribute'
    case LayerOperationType.layerStyle:
      return 'MapgisLayerStyle'
    case LayerOperationType.labelStyle:
      return 'MapgisLabelStyle'
    case LayerOperationType.modelSetting:
      return 'Mapgis3dModelSetting'
    case LayerOperationType.modelStretch:
      return 'Mapgis3dModelStretch'
    case LayerOperationType.modelTransform:
      return 'Mapgis3dModelTransform'
    case LayerOperationType.query:
      return 'MapgisAttributeQuery'
    default:
      return null
  }
}

/**
 * 生成处理后的图层操作列表配置，props传入的可以覆盖默认的配置
 *
 * @param {Object} layerOperations props传入的图层操作列表配置
 * @param {Array} sharedOperations 共享的图层操作列表配置
 * @param {Function} getActionFunction 操作项动作的方法
 * @return {Object} 处理后的图层操作列表配置
 * */
export const getLayerOperations = (
  layerOperations: object,
  sharedOperations: Array<LayerOperation>,
  getActionFunction: Function
): object => {
  const defaultLayerOperations = {}

  Object.keys(defaultLayerOperationSet).forEach(opertionKey => {
    defaultLayerOperationSet[opertionKey].operations.forEach(operation => {
      const mode = defaultLayerOperationSet[opertionKey].showModes[operation]
      let supportedOriginLayerTypes

      // 如果配置了支持的原始图层类型
      if (
        defaultLayerOperationSet[opertionKey].supportedOriginLayerTypes &&
        defaultLayerOperationSet[opertionKey].supportedOriginLayerTypes[operation]
      ) {
        supportedOriginLayerTypes = defaultLayerOperationSet[opertionKey].supportedOriginLayerTypes[operation]
      }

      defaultLayerOperations[opertionKey] = defaultLayerOperations[opertionKey] ?? []
      defaultLayerOperations[opertionKey].push({
        // 操作项ID
        id: operation,
        // 操作项名称
        label: getLayerOperationLabel(operation),
        // 操作项提示
        tip: getLayerOperationTip(operation),
        // 操作项图标
        icon: getLayerOperationIcon(operation),
        // 操作项动作
        action: getActionFunction ? getActionFunction(operation) : null,
        // 操作项显示模式
        mode: mode ? mode : LayerShowMode.all,
        // 支持的原始图层类型
        supportedOriginLayerTypes,
        // 操作项打开的组件
        component: getLayerOperationComponent(operation)
      })
    })
  })

  // 如果传入的layerOperations不为空，则需要处理
  if (layerOperations && Object.keys(layerOperations).length !== 0) {
    Object.keys(defaultLayerOperations).forEach(opertionKey => {
      // 需要覆盖或填充
      if (layerOperations[opertionKey]) {
        defaultLayerOperations[opertionKey] = layerOperations[opertionKey].map(operation => {
          const defaultOperation = defaultLayerOperations[opertionKey].find(
            defaultOperation => defaultOperation.id === operation.id
          )
          return defaultOperation ? { ...defaultOperation, ...operation } : operation
        })
      }
    })
  }

  // 获取共享的图层操作列表配置，用于修改默认的图层操作列表配置
  if (sharedOperations && sharedOperations.length !== 0) {
    Object.keys(defaultLayerOperations).forEach(opertionKey => {
      // 需要覆盖
      defaultLayerOperations[opertionKey] = defaultLayerOperations[opertionKey].map(operation => {
        // 获取共享的图层操作列表配置
        const sharedOperation = sharedOperations.find(sharedOperation => sharedOperation.id === operation.id)
        if (sharedOperation) {
          operation = { ...operation, ...sharedOperation }
        }

        return operation
      })
    })
  }

  return defaultLayerOperations
}

/**
 * 根据操作类型获取对应的操作函数
 *
 * @param {Array<any>} layerOpertionConfig 单个图层的操作配置
 * @param {LayerOperationType} layerOperationType 操作类型
 * @return {Function} 操作函数
 */
export const getLayerOperationActionByOperationType = (
  layerOpertionConfig: Array<any>,
  layerOperationType: LayerOperationType
): Function => {
  let action: Function

  for (let index = 0; index < layerOpertionConfig.length; index++) {
    if (layerOpertionConfig[index].id === layerOperationType) {
      action = layerOpertionConfig[index].action
      break
    }
  }
  return action
}

/**
 * 根据操作类型获取对应的组件
 *
 * @param {Array<any>} layerOpertionConfig 单个图层的操作配置
 * @param {LayerOperationType} layerOperationType 操作类型
 * @return {Function} 操作函数
 */
export const getLayerOperationComponentByOperationType = (
  layerOpertionConfig: Array<any>,
  layerOperationType: LayerOperationType
): Function => {
  let component

  for (let index = 0; index < layerOpertionConfig.length; index++) {
    if (layerOpertionConfig[index].id === layerOperationType) {
      component = layerOpertionConfig[index].component
      break
    }
  }
  return component
}
