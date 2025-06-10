import EditMenuType from './enum/editMenuType'
import ShowMode from './enum/showMode'

/**
 * 根据图层类型，获取编辑配置中的图层名称
 * @private
 * @param {String} layerType common的图层类型
 * @param {any} zondy zondy命名空间
 * @return {String} 编辑配置中的图层名称
 * */
export const getLayerNameByType = (layerType: string, zondy: any): string => {
  const { LayerType, SubLayerType } = zondy.enum
  switch (layerType) {
    case LayerType.group:
      return 'GroupLayer'
    case LayerType.IGSMapImage:
      return 'IGSMapImageLayer'
    case SubLayerType.IGSMapImageSub:
      return 'IGSMapImageSublayer'
    case LayerType.arcgisMapImage:
      return 'ArcGISMapImageLayer'
    case SubLayerType.ArcGISMapImageSub:
      return 'ArcGISMapImageSublayer'
    case LayerType.igsTile:
      return 'IGSTileLayer'
    case LayerType.arcgisTile:
      return 'ArcGISTileLayer'
    case LayerType.webTileLayer:
      return 'WebTileLayer'
    case LayerType.igsVectorTile:
      return 'IGSVectorTileLayer'
    case SubLayerType.IGSVectorTileSub:
      return 'IGSVectorTileSublayer'
    case LayerType.arcgisVectorTile:
      return 'ArcGISVectorTileLayer'
    case SubLayerType.ArcGISVectorTileSub:
      return 'ArcGISVectorTileSublayer'
    case LayerType.igsImage:
      return 'IGSImageLayer'
    case LayerType.wmts:
      return 'WMTSLayer'
    case LayerType.wms:
      return 'WMSLayer'
    case SubLayerType.WMSSub:
      return 'WMSSublayer'
    case LayerType.wfs:
      return 'WFSLayer'
    case LayerType.igsFeature:
      return 'IGSFeatureLayer'
    case LayerType.geojson:
      return 'GeoJSONLayer'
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
    case LayerType.m3dCache:
      return 'M3DModelCacheLayer'
    case LayerType.cesium3DTiles:
      return 'Cesium3DTilesCacheLayer'
    case LayerType.terrain:
      return 'TerrainCacheLayer'
    case LayerType.iserverScene:
      return 'ISSceneLayer'
    case SubLayerType.ISSceneSub:
      return 'ISSceneSublayer'
    case LayerType.s3m:
      return 'S3MTilesCacheLayer'
    case LayerType.echarts:
      return 'EchartsLayer'
    case LayerType.mapv:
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
    default:
      return null
  }
}

/**
 * 根据图层类型，获取单个图层对应的编辑菜单的配置文件
 * @private
 * @param {Object} config 所以图层对应的编辑菜单的配置文件对象
 * @param {String} layerType common的图层类型
 * @param {any} zondy zondy命名空间
 * @return {Array} 图层对应的编辑菜单的配置文件
 * */
export const getMenuConfigByLayerName = (config: object, layerType: string, zondy: any): object => {
  return config[getLayerNameByType(layerType, zondy)]
}

/**
 * 根据编辑菜单类型，获取编辑菜单名称
 * @private
 * @param {EditMenuType} editMenuType 编辑菜单类型
 * @return {String} 编辑菜单名称
 * */
export const getEditMenuName = (editMenuType: EditMenuType): string => {
  switch (editMenuType) {
    case EditMenuType.zoomTo:
      return '缩放至'
    case EditMenuType.rename:
      return '重命名'
    case EditMenuType.opacity:
      return '透明度'
    case EditMenuType.visible:
      return '图层显隐'
    case EditMenuType.delete:
      return '删除'
    case EditMenuType.attribute:
      return '图层属性'
    case EditMenuType.info:
      return '图层信息'
    case EditMenuType.layerStyle:
      return '图层样式'
    case EditMenuType.labelStyle:
      return '注记样式'
    case EditMenuType.toTop:
      return '置顶'
    case EditMenuType.toBottom:
      return '置底'
    case EditMenuType.layerRaise:
      return '上移一层'
    case EditMenuType.layerLower:
      return '下移一层'
    default:
      return '无名对应名称'
  }
}

/**
 * 根据编辑菜单类型，获取编辑菜单图标名称
 * @private
 * @param {EditMenuType} editMenuType 编辑菜单类型
 * @return {String} 编辑菜单图标名称
 * */
export const getEditMenuIcon = (editMenuType: EditMenuType): string => {
  switch (editMenuType) {
    case EditMenuType.zoomTo:
      return 'mapgis-navigation'
    case EditMenuType.rename:
      return 'mapgis-edit'
    case EditMenuType.opacity:
      return 'mapgis-opacity'
    case EditMenuType.visible:
      return 'mapgis-kejian'
    case EditMenuType.delete:
      return 'mapgis-delete'
    case EditMenuType.attribute:
      return 'mapgis-fenleiguanli'
    case EditMenuType.info:
      return 'mapgis-info'
    case EditMenuType.layerStyle:
      return 'mapgis-color'
    case EditMenuType.labelStyle:
      return 'mapgis-font-size'
    case EditMenuType.toTop:
      return 'mapgis-shang'
    case EditMenuType.toBottom:
      return 'mapgis-xia'
    case EditMenuType.layerRaise:
      return 'mapgis-arrowup'
    case EditMenuType.layerLower:
      return 'mapgis-arrowdown'
    default:
      return '暂无图标'
  }
}

/**
 * 生成每个图层对应的编辑菜单的配置文件
 * @private
 * @param {Object} layerOpertions props传入的编辑菜单的配置文件
 * @param {Function} getActionFunction 获取操作项对应的操作函数的方法，没有则不执行
 * @return {Object} 图层对应的编辑菜单的配置文件
 * */
export const getEditMenuConfig = (layerOpertions: object, getActionFunction: Function): object => {
  const config = {
    GroupLayer: [],
    IGSMapImageLayer: [],
    IGSMapImageSublayer: [],
    ArcGISMapImageLayer: [],
    ArcGISMapImageSublayer: [],
    IGSTileLayer: [],
    ArcGISTileLayer: [],
    WebTileLayer: [],
    IGSVectorTileLayer: [],
    IGSVectorTileSublayer: [],
    ArcGISVectorTileLayer: [],
    IGSImageLayer: [],
    WMTSLayer: [],
    WMSLayer: [],
    WMSSublayer: [],
    WFSLayer: [],
    IGSFeatureLayer: [],
    GeoJSONLayer: [],
    GraphicsLayer: [],
    IGSSceneLayer: [],
    IGSSceneSublayer: [],
    IGSSceneM3DCacheSublayer: [],
    IGSSceneMapRefSublayer: [],
    IGSSceneLabelSublayer: [],
    IGSSceneTerrianSublayer: [],
    M3DModelCacheLayer: [],
    Cesium3DTilesCacheLayer: [],
    TerrainCacheLayer: [],
    ISSceneLayer: [],
    ISSceneSublayer: [],
    S3MTilesCacheLayer: [],
    EchartsLayer: [],
    MapVLayer: [],
    KMLLayer: [],
    KMZLayer: [],
    DataFlowLayer: [],
    UnknownLayer: [],
    MultiChooseLayer: []
  }
  const editMenuTypeRule = {
    GroupLayer: {
      menus: [EditMenuType.rename, EditMenuType.delete, EditMenuType.opacity, EditMenuType.visible],
      showModes: {}
    },
    IGSMapImageLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.layerStyle,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    IGSMapImageSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.visible,
        EditMenuType.zoomTo,
        EditMenuType.rename,
        EditMenuType.layerStyle,
        EditMenuType.attribute,
        EditMenuType.info
      ],
      showModes: {}
    },
    ArcGISMapImageLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    ArcGISMapImageSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info
      ],
      showModes: {}
    },
    IGSTileLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    ArcGISTileLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    WebTileLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.visible,
        EditMenuType.zoomTo,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    IGSVectorTileLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    IGSVectorTileSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.labelStyle
      ],
      showModes: {
        labelStyle: ShowMode.showIn3D
      }
    },
    ArcGISVectorTileLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower
      ],
      showModes: {}
    },
    IGSImageLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    WMTSLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    WMSLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    },
    WMSSublayer: {
      menus: [
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info
      ],
      showModes: {}
    },
    WFSLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.labelStyle,
        EditMenuType.delete
      ],
      showModes: {
        labelStyle: ShowMode.showIn3D
      }
    },
    IGSFeatureLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.labelStyle,
        EditMenuType.delete
      ],
      showModes: {
        labelStyle: ShowMode.showIn3D
      }
    },
    GeoJSONLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.labelStyle,
        EditMenuType.delete
      ],
      showModes: {
        labelStyle: ShowMode.showIn3D
      }
    },
    IGSSceneLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    IGSSceneSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info
      ],
      showModes: {}
    },
    IGSSceneM3DCacheSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.labelStyle
      ],
      showModes: {}
    },
    IGSSceneMapRefSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.labelStyle
      ],
      showModes: {}
    },
    IGSSceneLabelSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.labelStyle
      ],
      showModes: {}
    },
    IGSSceneTerrianSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.labelStyle
      ],
      showModes: {}
    },
    M3DModelCacheLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.delete
      ],
      showModes: {}
    },
    Cesium3DTilesCacheLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.layerStyle,
        EditMenuType.delete
      ],
      showModes: {}
    },
    TerrainCacheLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    ISSceneLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    ISSceneSublayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    S3MTilesCacheLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    EchartsLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    MapVLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    KMLLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    KMZLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    DataFlowLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.attribute,
        EditMenuType.info,
        EditMenuType.delete
      ],
      showModes: {}
    },
    UnknownLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.zoomTo,
        EditMenuType.visible,
        EditMenuType.rename,
        EditMenuType.delete
      ],
      showModes: {}
    },
    MultiChooseLayer: {
      menus: [
        EditMenuType.opacity,
        EditMenuType.visible,
        EditMenuType.toTop,
        EditMenuType.toBottom,
        EditMenuType.layerRaise,
        EditMenuType.layerLower,
        EditMenuType.delete
      ],
      showModes: {}
    }
  }
  Object.keys(editMenuTypeRule).forEach(key => {
    editMenuTypeRule[key].menus.forEach(editMenuType => {
      const mode = editMenuTypeRule[key].showModes[editMenuType]
      config[key].push({
        // 操作项ID
        id: editMenuType,
        // 操作项名称
        label: getEditMenuName(editMenuType),
        // 操作项图标
        icon: getEditMenuIcon(editMenuType),
        // 替换当前操作项的默认行为
        action: getActionFunction(editMenuType),
        // 操作项是否在地图视图或场景视图中显示，参考ShowMode枚举
        mode: mode ? mode : ShowMode.all,
        // 设置当前操作项要打开的组件，不设置则打开默认组件，没有对应的组件，则不打开
        component: null
      })
    })
  })
  Object.keys(layerOpertions).forEach(key => {
    if (config[key]) {
      config[key] = Object.assign(config[key], layerOpertions[key])
    } else {
      config[key] = layerOpertions[key]
    }
  })
  return config
}

/**
 * 根据操作类型获取操作函数
 * @param {Array<any>} configs 操作配置数组
 * @param {EditMenuType} type 操作类型
 * @return {Function} 操作函数
 */
export const getActionByType = (configs: Array<any>, type: EditMenuType): Function => {
  let action: Function
  for (let index = 0; index < configs.length; index++) {
    if (configs[index].id === type) {
      action = configs[index].action
      break
    }
  }
  return action
}
