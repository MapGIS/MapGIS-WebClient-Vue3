import { LayerEventType, LayerType, TokenAttachType, SubLayerType } from '@mapgis/webclient-common'
import { ServiceType } from './layer-type'

/**
 * 从 ServiceType 枚举动态生成服务类型匹配正则表达式
 * 按长度降序排序，确保更长的模式（如 arcgis/MapServer）优先匹配
 */
function buildServiceTypeRegex(): RegExp {
  const serviceTypes = Object.values(ServiceType)

  // 分离 ArcGIS 类型和普通类型
  const arcgisTypes: string[] = []
  const normalTypes: string[] = []

  serviceTypes.forEach(type => {
    if (type.includes('/')) {
      // ArcGIS 类型：arcgis/MapServer -> 提取 MapServer 部分用于匹配
      const baseType = type.split('/').pop()!
      if (!arcgisTypes.includes(baseType)) {
        arcgisTypes.push(baseType)
      }
    } else {
      // 普通类型
      normalTypes.push(type)
    }
  })

  // 按长度降序排序，确保更长的模式优先匹配
  normalTypes.sort((a, b) => b.length - a.length)
  arcgisTypes.sort((a, b) => b.length - a.length)

  // 构建正则：先匹配 ArcGIS 类型（/arcgis/MapServer），再匹配普通类型（/MapServer）
  const patterns: string[] = []

  if (arcgisTypes.length > 0) {
    // 转义特殊字符并构建 ArcGIS 匹配模式
    const escapedArcgisTypes = arcgisTypes.map(type => escapeRegex(type)).join('|')
    patterns.push(`arcgis/(?:${escapedArcgisTypes})`)
  }

  if (normalTypes.length > 0) {
    // 转义特殊字符并构建普通类型匹配模式
    const escapedNormalTypes = normalTypes.map(type => escapeRegex(type)).join('|')
    patterns.push(escapedNormalTypes)
  }

  // 组合所有模式，按长度降序（长的在前）
  const combinedPattern = patterns.join('|')
  return new RegExp(`/(?:${combinedPattern})(?:/|$)`, 'i')
}

/**
 * 转义正则表达式中的特殊字符
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 服务类型匹配正则表达式（动态生成，按长度优先匹配）
 */
const SERVICE_TYPE_REGEX = buildServiceTypeRegex()

/**
 * 根据图层ID获取common图层对象，同步方法，若图层未加载完毕，则无法找到图层，如果传了sublayerId，则返回的是子图层对象，没传则返回图层对象，没找到返回空对象
 * @param {Object} options 查询参数
 * @param {String} [options.layerId] 图层ID，选填，通过图层Id和子图层Id来查找图层
 * @param {String} [options.sublayerId] 子图层ID，选填，通过图层Id和子图层Id来查找图层
 * @param {any} [options.map] 图层管理容器，选填，某些特殊情况下无法从useView()中获取map对象，此时可以从外部传入
 * @return {any|null} common图层对象
 */
export const findLayerById = (options: { layerId?: string; sublayerId?: string; map?: any }): any => {
  options = options || {}
  const map = options.map
  const { layerId, sublayerId } = options
  let findLayer = null

  // 1 子图层Id存在，先获取图层对象，再获取子图层对象
  if (sublayerId) {
    const layer = map.findLayerById(layerId)
    if (layer) {
      findLayer = layer.findSublayerById(sublayerId)
    }
  }
  // 2 仅有图层Id，直接获取图层对象
  else {
    findLayer = map.findLayerById(layerId)
  }

  return findLayer
}

/**
 * 根据图层ID获取common图层对象，异步方法，一定可以在callback回调中拿到layer，如果传了sublayerId，则返回的是子图层对象，没传则返回图层对象，没找到返回空对象
 * @param {Object} options 查询参数
 * @param {String} [options.layerId] 图层ID，选填，通过图层Id和子图层Id来查找图层
 * @param {String} [options.sublayerId] 子图层ID，选填，通过图层Id和子图层Id来查找图层
 * @param {any} [options.map] 图层管理容器，选填，某些特殊情况下无法从useView()中获取map对象，此时可以从外部传入
 * @param {any} [options.callback] 查询到innerLayer后执行的回调函数，必填
 * @return {any|null} common图层对象
 */
export const findLayerByIdAsync = (options: {
  layerId?: string
  sublayerId?: string
  map?: any
  callback?: any
}): any => {
  options = options || {}
  const map = options.map
  const { layerId, sublayerId, callback } = options

  let findLayer = findLayerById(options)

  // 找到common的图层或子图层对象
  if (findLayer) {
    callback(findLayer)
  }
  // 图层或子图层对象不存在
  else {
    // 要查找子图层，但是子图层对象不存在
    if (sublayerId) {
      // 先找到子图层对应的图层对象
      const layer = findLayerById({ layerId, map })
      // 图层对象存在
      if (layer) {
        // 图层加载完毕，子图层ID输错找不到图层
        if (layer.loaded) {
          callback(findLayer)
        }
        // 等待图层加载完毕后再进行查询
        else {
          const layerLoaded = () => {
            // 如果子图层Id输错也会返回null
            findLayer = findLayerById(options)
            layer.off(LayerEventType.layerViewCreated, layerLoaded)
            callback(findLayer)
          }
          layer.on(LayerEventType.layerViewCreated, layerLoaded)
        }
      }
      // 图层Id输错找不到图层
      else {
        callback(findLayer)
      }
    }
    //图层输错找不到图层
    else {
      callback(findLayer)
    }
  }

  return findLayer
}

/**
 * 获取InnerLayer对象，私有方法，异步方法
 * @param {any} findLayer 找到的图层对象，必填，common的layer对象或者sublayer对象
 * @param {any} view 场景/地图视图对象，必填
 * @param {any} zondy zondy命名空间，必填
 * @param {Function} callback 查询到innerLayer后执行的回调函数
 */
const _getInnerLayer = (findLayer: any, view: any, zondy: any, callback: Function) => {
  let innerLayer
  // 2 图层存在，开始获取innerLayer
  if (findLayer) {
    const isSublayerType = isSublayer(findLayer, zondy)
    // 2.1 获取innerLayer，在执行getInnerLayer时，图层视图创建完毕事件有可能没有触发，innerLayer没有创建完毕
    if (isSublayerType) {
      innerLayer = view.getInnerLayer(findLayer.layer.id, findLayer.id)
    } else {
      innerLayer = view.getInnerLayer(findLayer.id)
    }
    // 2.2 innerLayer没有创建完毕
    if (!innerLayer) {
      // 注册 layerview-created事件来监听innerLayer是否加载完毕
      const layerViewCreated = (result: {
        layerView: {
          innerLayer: any
          layer: { id: string }
        }
      }) => {
        if (isSublayerType) {
          if (result.layerView.layer.id === findLayer.layer.id) {
            innerLayer = view.getInnerLayer(findLayer.layer.id, findLayer.id)
            view.off(LayerEventType.layerViewCreated, layerViewCreated)
            callback({
              innerLayer,
              layer: findLayer
            })
          }
        } else if (result.layerView.layer.id === findLayer.id) {
          view.off(LayerEventType.layerViewCreated, layerViewCreated)
          callback({
            innerLayer: result.layerView.innerLayer,
            layer: findLayer
          })
        }
      }
      view.on(LayerEventType.layerViewCreated, layerViewCreated)
    }
    // 2.2 innerLayer创建完毕
    else {
      callback({
        innerLayer,
        layer: findLayer
      })
    }
  }
}

/**
 * 获取InnerLayer对象，异步方法，一定可以在callback回调中拿到innerLayer
 * @param {Object} options 查询参数
 * @param {Object} [options.layer] 图层对象，选填，如果传入了layer参数，则不通过layerId和sublayerId来查询图层对象
 * @param {String} [options.layerId] 图层Id，选填，通过图层Id和子图层Id来查找图层
 * @param {String} [options.sublayerId] 子图层Id，选填，通过图层Id和子图层Id来查找图层
 * @param {any} [options.view] 场景/地图视图对象，必填
 * @param {any} [options.zondy] zondy命名空间，选填，某些特殊情况下无法从useView()中获取zondy对象，此时可以从外部传入
 * @param {any} [options.callback] 查询到innerLayer后执行的回调函数，必填
 */
export const getInnerLayerAsync = (options: {
  layer?: object
  layerId?: string
  sublayerId?: string
  view?: any
  zondy?: any
  callback?: any
}) => {
  const { layerId, sublayerId, callback, view, layer } = options
  const { map } = view
  const zondy = options.zondy

  // 1 获取common图层对象，再callback中返回图层对象
  // 在组件层中不区分layer是common中的layer对象还是sublayer对象
  let findLayer
  if (layer) {
    findLayer = layer
    _getInnerLayer(findLayer, view, zondy, callback)
  } else {
    findLayerByIdAsync({
      layerId,
      sublayerId,
      map,
      callback: result => {
        findLayer = result
        _getInnerLayer(findLayer, view, zondy, callback)
      }
    })
  }
}

/**
 * 判断是否是子图层类型
 * @param {object} layer 图层对象，必填，可能是webclient-common库的layer或sublayer对象
 * @param {any} zondy zondy命名空间，选填，某些特殊情况下无法从useView()中获取zondy对象，此时可以从外部传入
 * @return {boolean} 是否是子图层类型
 */
export const isSublayer = (layer: object, zondy: any): boolean => {
  zondy = zondy
  return layer instanceof zondy.layer.SubLayer
}

/**
 * 查找已经加载了的图层
 * @param options 参数同上面的findLayerByIdAsync和getInnerLayerAsync
 */
export const findLoadedLayerAsync = (options: {
  layer?: any
  layerId?: string
  sublayerId?: string
  view?: any
  zondy?: any
  map?: any
  callback?: any
}) => {
  const { layer, layerId, sublayerId, view, zondy, map, callback } = options

  if (layer) {
    if (isSublayer(layer, zondy)) {
      callback(layer)
    } else {
      if (layer.loaded) {
        callback(layer)
      } else {
        getInnerLayerAsync({
          layer,
          view,
          zondy,
          callback: result => {
            callback(result.layer)
          }
        })
      }
    }
  } else {
    findLayerByIdAsync({
      layerId,
      sublayerId,
      map,
      callback: findLayer => {
        if (findLayer) {
          if (isSublayer(findLayer, zondy)) {
            callback(findLayer)
          } else {
            if (findLayer.loaded) {
              callback(findLayer)
            } else {
              getInnerLayerAsync({
                layerId,
                sublayerId,
                view,
                zondy,
                callback: result => {
                  callback(result.layer)
                }
              })
            }
          }
        } else {
          callback(findLayer)
        }
      }
    })
  }
}

/**
 * 根据图层类型获取图层名称
 * @param {String} type 图层类型
 */
export const getLayerName = type => {
  switch (type) {
    case LayerType.IGSTile:
      return 'IGS瓦片图层'
    case LayerType.ArcGISTile:
      return 'ArcGIS瓦片图层'
    case LayerType.webTile:
      return '网络瓦片图层'
    case LayerType.IGSImageTile:
      return 'IGS影像服务瓦片图层'
    case LayerType.IGSMapImage:
      return 'IGS地图图片图层'
    case LayerType.ArcGISMapImage:
      return 'ArcGIS地图图片图层'
    case LayerType.IGSVectorTile:
      return 'IGS矢量瓦片图层'
    case LayerType.ArcGISVectorTile:
      return 'ArcGIS矢量瓦片图层'
    case LayerType.IGSImage:
      return 'IGS影像服务图层'
    case LayerType.WMS:
      return 'WMS图层'
    case LayerType.WMTS:
      return 'WMTS图层'
    case LayerType.WFS:
      return 'WFS图层'
    case LayerType.IGSFeature:
      return 'IGS要素图层'
    case LayerType.graphics:
      return '几何图层'
    case LayerType.GeoJSON:
      return 'GeoJSON图层'
    case LayerType.IGSScene:
      return 'IGS场景图层'
    case LayerType.M3DModelCache:
      return 'M3D模型缓存图层'
    case LayerType.terrain:
      return '地形图层'
    case LayerType.video:
      return '视频图层'
    case LayerType.ISScene:
      return 'iServer场景图层'
    case LayerType.S3MModelCache:
      return 'S3M模型缓存图层'
    case LayerType.ECharts:
      return 'ECharts图层'
    case LayerType.MapV:
      return 'MapV图层'
    case SubLayerType.ArcGISMapImageSub:
      return 'ArcGIS地图图片子图层'
    case SubLayerType.ArcGISVectorTileSub:
      return 'ArcGIS矢量瓦片子图层'
    case SubLayerType.IGSMapImageSub:
      return 'IGS地图图片子图层'
    case SubLayerType.IGSSceneSub:
      return 'IGS场景子图层'
    case SubLayerType.IGSSceneSubLabel:
      return 'IGS场景注记子图层'
    case SubLayerType.IGSSceneSubM3DCache:
      return 'IGS场景模型缓存子图层'
    case SubLayerType.IGSSceneSubMapRef:
      return 'IGS场景覆盖物子图层'
    case SubLayerType.IGSSceneSubTerrian:
      return 'IGS场景地形子图层'
    case SubLayerType.IGSVectorTileSub:
      return 'IGS矢量瓦片子图层'
    case SubLayerType.ISSceneSubS3MCache:
      return 'iServer模型缓存子图层'
    case SubLayerType.WMSSub:
      return 'WMS子图层'
    case SubLayerType.WMTSSub:
      return 'WMTS子图层'
    case LayerType.unknown:
    default:
      return '自定义图层'
  }
}

/**
 * 清除地形图层
 * @param {object} map 3D场景/地图对象，必填
 */
export const clearTerrain = map => {
  if (!map) return

  // 查找并删除所有地形图层
  const terrainLayers = map.layers.filter((layer: any) => layer.type === LayerType.terrain)

  terrainLayers.forEach((layer: any) => {
    map.remove(layer)
  })
}

/**
 * 尝试从完整 URL 或单纯路径中识别服务类型
 * 使用统一正则匹配，按长度优先匹配（更长的模式优先）
 * 注意：只能识别 ServiceType 枚举中的类型，无法识别其他类型
 */
export function detectServiceType(target: string): ServiceType | '' {
  if (!target) {
    return ''
  }

  const path = safeExtractPathname(target)

  if (!path) {
    return ''
  }

  const match = path.match(SERVICE_TYPE_REGEX)
  if (!match) {
    return ''
  }

  // 提取匹配到的服务类型字符串（去除前后的斜杠）
  const matchedSegment = match[0].replace(/^\/|\/$/g, '')

  // 判断是否是 ArcGIS 类型（包含 arcgis/ 前缀）
  if (matchedSegment.startsWith('arcgis/')) {
    // ArcGIS 类型：arcgis/MapServer -> 查找枚举值 arcgis/MapServer
    const enumValue = Object.values(ServiceType).find(value => value === matchedSegment) as ServiceType | undefined
    return enumValue || ''
  } else {
    // 普通类型：MapServer -> 查找枚举值 MapServer
    const enumValue = Object.values(ServiceType).find(value => value === matchedSegment && !value.includes('/')) as
      | ServiceType
      | undefined
    return enumValue || ''
  }
}

/**
 * 容错处理路径解析，兼容相对路径和非 URL 字符串
 */
function safeExtractPathname(target: string): string {
  try {
    const parsed = new URL(target)
    return parsed.pathname
  } catch (error) {
    // target 可能是一个 path
    if (target.startsWith('http://') || target.startsWith('https://')) {
      return ''
    }

    return target
  }
}

/**
 * 添加图层
 * @param {object} zondy zondy命名空间，必填
 * @param {object} view 3D场景/地图视图对象，必填
 * @param {object} map 3D场景/地图对象，必填
 * @param {object} layerOptions 图层参数，必填
 * @returns {object} 添加的图层对象
 */
export const addLayerByOptions = async (
  zondy,
  view,
  map,
  layerOptions: {
    type?
    url
    tokenKey?
    tokenValue?
    tokenAttachType?
    tiledMap?
    tiledImage?
    headers?
  },
  jump = true
) => {
  let newLayer = null
  const { tiledMap, tiledImage, tokenKey, tokenValue, tokenAttachType, headers } = layerOptions
  let { type } = layerOptions

  if (!type) {
    type = detectServiceType(layerOptions.url)
  }

  if (tokenKey && tokenValue && !headers) {
    // 问题分析：目前设置tokenAttachType为TokenAttachType.header无效，即设置了，token还是在url上，js层暂未实现
    // 修改说明：如果设置了tokenAttachType为TokenAttachType.header，则将tokenKey和tokenValue设置到headers中
    // 修改人：龚跃健-2026-01-04
    if (tokenAttachType === TokenAttachType.header) {
      delete layerOptions.tokenAttachType
      delete layerOptions.tokenKey
      delete layerOptions.tokenValue
      layerOptions.headers = { [tokenKey]: tokenValue }
    }
  }

  switch (type) {
    // IGServer地图服务
    case LayerType.IGSMapImage:
      if (tiledMap) {
        newLayer = new zondy.layer.IGSTileLayer({ ...layerOptions })
      } else {
        newLayer = new zondy.layer.IGSMapImageLayer({ ...layerOptions })
      }
      break
    // IGServer栅格瓦片服务
    case LayerType.IGSTile:
      newLayer = new zondy.layer.IGSTileLayer({ ...layerOptions })
      break
    // IGServer矢量瓦片服务
    case LayerType.IGSVectorTile:
      newLayer = new zondy.layer.IGSVectorTileLayer({ ...layerOptions })
      break
    // IGServer影像服务
    case LayerType.IGSImage:
      if (tiledImage) {
        newLayer = new zondy.layer.IGSImageryTileLayer({ ...layerOptions })
      } else {
        newLayer = new zondy.layer.IGSImageryLayer({ ...layerOptions })
      }
      break
    // IGServer影像服务（明确指定类型为瓦片型影像服务）
    case LayerType.IGSImageTile:
      newLayer = new zondy.layer.IGSImageryTileLayer({ ...layerOptions })
      break
    // IGServer要素服务
    case LayerType.IGSFeature:
      newLayer = new zondy.layer.IGSFeatureLayer({ ...layerOptions })
      break
    // OGC WMS服务
    case LayerType.WMS:
      newLayer = new zondy.layer.WMSLayer({ ...layerOptions })
      break
    // OGC WMTS服务
    case LayerType.WMTS:
      newLayer = new zondy.layer.WMTSLayer({ ...layerOptions })
      break
    // OGC WFS服务
    case LayerType.WFS:
      newLayer = new zondy.layer.WFSLayer({ ...layerOptions })
      break
    // ArcGIS地图服务
    case LayerType.ArcGISMapImage:
      if (tiledMap) {
        newLayer = new zondy.layer.ArcGISTileLayer({ ...layerOptions })
      } else {
        newLayer = new zondy.layer.ArcGISMapImageLayer({ ...layerOptions })
      }
      break
    // ArcGIS地图服务（明确指定类型为瓦片型地图服务）
    case LayerType.ArcGISTile:
      newLayer = new zondy.layer.ArcGISTileLayer({ ...layerOptions })
      break
    // ArcGIS矢量瓦片服务
    case LayerType.ArcGISVectorTile:
      newLayer = new zondy.layer.ArcGISVectorTileLayer({ ...layerOptions })
      break
    // GeoJSON服务
    case LayerType.GeoJSON:
      newLayer = new zondy.layer.GeoJSONLayer({ ...layerOptions })
      break
    // IGServer场景服务
    case LayerType.IGSScene:
      newLayer = new zondy.layer.IGSSceneLayer({ ...layerOptions })
      break
    // IGServer M3D服务
    case LayerType.M3DModelCache:
      newLayer = new zondy.layer.M3DModelCacheLayer({
        ...layerOptions
      })
      break
    // 3D Tiles服务
    case LayerType.cesium3DTilesModelCache:
      newLayer = new zondy.layer.Cesium3DTilesCacheLayer({ ...layerOptions })
      break
    // 地形缓存服务
    case LayerType.terrain:
      // 删除已加载的地形
      clearTerrain(map)
      newLayer = new zondy.layer.TerrainCacheLayer({ ...layerOptions })
      break
    default:
      break
  }

  if (newLayer) {
    map.add(newLayer)

    if (jump) {
      newLayer.once(LayerEventType.layerViewCreated, () => {
        view.goTo({
          layer: newLayer
        })
      })
    }
  }

  return newLayer
}
