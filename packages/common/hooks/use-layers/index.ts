import { onMounted, onUnmounted, shallowRef } from 'vue'
import { isScene } from '@mapgis/webclient-vue3-common-utils'
import type { Layer } from '@mapgis/webclient-vue3-common-utils'
import type { TokenAttachType } from '@mapgis/webclient-common'
import {
  LayerType,
  LayerEventType,
  IGSMapImageLayer,
  IGSFeatureLayer,
  IGSTileLayer,
  IGSVectorTileLayer,
  WMSLayer,
  WMTSLayer,
  ArcGISMapImageLayer,
  GeoJSONLayer,
  IGSSceneLayer,
  M3DModelCacheLayer,
  Cesium3DTilesCacheLayer,
  TerrainCacheLayer,
  WebTileLayer
} from '@mapgis/webclient-common'

/*
 *   id: xxx                        // 唯一ID
 *   title: xxx                     // 服务数据名称
 *   type: xxx                      // 服务数据类型，与WebClient Common库中的LayerType保持一致
 *   url: xxx                       // 服务URL，可以http或https开头，不开头的时候，需要根据sourceType拼接上window.SERVERS_CONFIG中对应的服务地址
 *   sourceType: xxx                // 服务数据来源类型，取值igs、file等，默认是igs，表示IGServer服务，当为file时，表示文件服务
 *   tokenKey: xxx                  // 服务访问令牌key
 *   tokenValue: xxx                // 服务访问令牌值
 *   tokenPosition: xxx             // 服务访问令牌位置，取值header|body|normal|url
 *   jump: xxx                      // 表示跳转，可取值true|false|{}，默认为true，需要加载时或再次点击时跳转需要设置为true|跳转位置
 */
export interface Service {
  id: string
  title: string
  type: LayerType
  url: string
  renderMode?: string
  sourceType: 'igs' | 'file'
  tokenKey?: string
  tokenValue?: string
  tokenPosition?: TokenAttachType
  jump?: boolean | {}
}

export const useLayers = (geoView: any) => {
  const { map } = geoView

  /**
   *  map中的所有图层
   */
  let allLayers = map.layers.items || []
  /**
   *  保留必要属性的图层列表
   */
  const layerList = shallowRef<Layer[]>(_filterLayerList())

  onMounted(() => {
    // 监听图层删除完毕事件
    geoView.on(LayerEventType.layerViewRemove, handleLayerChange)
    // 监听图层视图创建完毕事件
    geoView.on(LayerEventType.layerViewCreated, handleLayerChange)
  })

  onUnmounted(() => {
    geoView.off(LayerEventType.layerViewRemove, handleLayerChange)
    geoView.off(LayerEventType.layerViewCreated, handleLayerChange)
  })

  function handleLayerChange() {
    // 图层改变事件
    allLayers = map.layers.items
    layerList.value = _filterLayerList()
  }

  /**
   * @description 获取所有innerLayers
   */
  function getAllInnerLayers() {
    const innerLayers = []
    allLayers.forEach((layer: Layer) => {
      const innerLayer = geoView.getInnerLayer(layer)
      innerLayers.push(innerLayer)
    })
    return innerLayers
  }

  /**
   * @description  根据layer获取innerLayer
   */
  function getInnerLayer(layer: Layer) {
    return geoView.getInnerLayer(layer)
  }

  /**
   * @description  根据父级layer和子layerId获取innerLayer
   */
  function getInnerLayerByParent(layer: Layer, id: string) {
    return geoView.getInnerLayer(layer, id)
  }

  /**
   * @description  根据layerId获取Layer
   */
  function getLayerById(id: string | number) {
    return map.findLayerById(id)
  }

  /**
   * @description  新增layer
   */
  function addLayer(layer: Layer) {
    map.add(layer)
  }

  /**
   * @description  根据id删除layer
   */
  function removeLayerById(id: string) {
    const findLayer = getLayerById(id)
    if (findLayer) {
      map.remove(findLayer)
    }
  }

  /**
   * @description  根据layer和子图层id获取子图层
   */
  function getSubLayerById(layer: Layer, id: string | number) {
    return layer.findSublayerById(id)
  }

  /**
   * @description 筛选出必要属性的图层
   */
  function _filterLayerList() {
    const pickKeys = ['id', 'url', 'type', 'title', 'visible']
    return _recurseLayers(allLayers, pickKeys)

    // 递归筛选属性
    function _recurseLayers(layers: Layer[], keys: string[]): Layer[] {
      return layers.map<Layer>((layer: Layer) => {
        const pickedLayer = {} as Layer
        for (const key of keys) {
          if (key in layer) {
            pickedLayer[key] = layer[key]
          }
        }

        let sublayers
        if (isScene(layer.type)) {
          sublayers = layer.activeScene?.sublayers?.items
        } else {
          sublayers = layer.sublayers?.items
        }

        if (sublayers?.length) {
          pickedLayer.sublayers = _recurseLayers(sublayers, keys)
        }
        return pickedLayer
      })
    }
  }

  /**
   * 是否为自定义图层
   * @param type 图层类型
   * @returns
   */
  function isCustomLayer(type) {
    return ![
      LayerType.IGSMapImage,
      LayerType.IGSFeature,
      LayerType.IGSTile,
      LayerType.IGSVectorTile,
      LayerType.WMS,
      LayerType.WMTS,
      LayerType.ArcGISMapImage,
      LayerType.GeoJSON,
      LayerType.webTile,
      LayerType.IGSScene,
      LayerType.M3DModelCache,
      LayerType.cesium3DTilesModelCache,
      LayerType.terrain
    ].includes(type)
  }

  /*
   * 添加服务
   *   service.id: xxx                        // 唯一ID
   *   service.title: xxx                     // 服务数据名称
   *   service.type: xxx                      // 服务数据类型，与WebClient Common库中的LayerType保持一致
   *   service.url: xxx                       // 服务URL，可以http或https开头，不开头的时候，需要根据sourceType拼接上window.SERVERS_CONFIG中对应的服务地址
   *   service.renderMode:xxx                 // 渲染模式，gdbp图层取值：'client'、'server'；igs地图服务和wms服务取值：'image'、'tile'
   *   service.sourceType: xxx                // 服务数据来源类型，取值igs、file等，默认是igs，表示IGServer服务，当为file时，表示文件服务
   *   service.tokenKey: xxx                  // 服务访问令牌key
   *   service.tokenValue: xxx                // 服务访问令牌值
   *   service.tokenPosition: xxx             // 服务访问令牌位置，取值header|body|normal|url
   *   service.jump: xxx                      // 表示跳转，可取值true|false|{}，默认为true，需要加载时或再次点击时跳转需要设置为true|跳转位置
   */
  function addService(service) {
    let layer = map.findLayerById(service.id)

    if (!layer) {
      const options = { ...service }

      switch (service.type) {
        // MapGIS 地图服务
        case LayerType.IGSMapImage:
          layer = new IGSMapImageLayer({
            ...options
          })
          break
        // MapGIS 要素图层
        case LayerType.IGSFeature:
          const { url } = options
          if (url.includes('?') && url.includes('gdbps=')) {
            options.url = url.split('?')[0]
            options.gdbp = url.split('gdbps=')[1]
            if (!options.renderMode) {
              options.renderMode = 'server'
            }
          }
          layer = new IGSFeatureLayer({ ...options })
          break
        // MapGIS 瓦片服务
        case LayerType.IGSTile:
          layer = new IGSTileLayer({
            ...options
          })
          break
        // MapGIS 矢量瓦片服务
        case LayerType.IGSVectorTile:
          layer = new IGSVectorTileLayer({
            ...options
          })
          break
        // OGC WMS
        case LayerType.WMS:
          layer = new WMSLayer({
            ...options
          })
          break
        // OGC WMTS
        case LayerType.WMTS:
          layer = new WMTSLayer({
            ...options
          })
          break
        case LayerType.ArcGISMapImage:
          layer = new ArcGISMapImageLayer({ ...options })
          break
        case LayerType.GeoJSON:
          layer = new GeoJSONLayer({ ...options })
          break
        case LayerType.webTile:
          layer = new WebTileLayer({ ...options })
          break
        // MapGIS 场景服务
        case LayerType.IGSScene:
          layer = new IGSSceneLayer({
            ...options
          })
          break
        // MapGIS M3D服务
        case LayerType.M3DModelCache:
          options.extensionOptions = {
            autoReset: _isAutoJump(service)
          }
          layer = new M3DModelCacheLayer({
            ...options
          })
          break
        // 3D Tiles服务
        case LayerType.cesium3DTilesModelCache:
          options.extensionOptions = {
            autoReset: _isAutoJump(service)
          }
          layer = new Cesium3DTilesCacheLayer({
            ...options
          })
          break
        // 地形缓存服务
        case LayerType.terrain:
          // 删除已加载的地形
          _clearTerrain()
          // 添加新的地形
          layer = new TerrainCacheLayer({
            ...options
          })
          break
        default:
          break
      }

      if (layer) {
        map.add(layer)

        layer.on(LayerEventType.layerViewCreated, () => {
          _jumpService(service)
        })
      }
    } else {
      _jumpService(service)
    }
  }

  // 清空地形
  function _clearTerrain() {
    map.layers.items.forEach(layer => {
      if (layer.type === LayerType.terrain) {
        map.remove(layer)
      }
    })
  }

  function _jumpService(service) {
    const layer = map.findLayerById(service.id)

    if (service.jump !== undefined) {
      if (typeof service.jump === 'object') {
        geoView.flyTo({
          ...service.jump
        })
      } else if (typeof service.jump === 'boolean') {
        if (service.jump) {
          geoView.goTo({
            layer
          })
        }
      }
    } else {
      geoView.goTo({
        layer
      })
    }
  }

  function _isAutoJump(service) {
    if (service.jump !== undefined) {
      if (typeof service.jump === 'boolean' && service.jump) {
        return true
      }
      return false
    } else {
      return true
    }
  }

  return {
    layerList,
    allLayers,
    addLayer,
    removeLayerById,
    handleLayerChange,
    getAllInnerLayers,
    getLayerById,
    getInnerLayer,
    getSubLayerById,
    getInnerLayerByParent,
    addService,
    isCustomLayer
  }
}
