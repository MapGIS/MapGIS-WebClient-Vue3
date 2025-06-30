import type { QueryLayerParams, QueryOtherOptions } from '../feature-query/types'
import { zondy } from '@mapgis/webclient-common'

const { LayerType, SubLayerType, GeometryType } = zondy.enum
const { MapServer, FeatureServer, ArcGISMapServer } = zondy.service

export interface AttributeTableQueryRequest {
  queryServer?: object
  queryMethodName?: string
  queryLayerType?: string
  queryOptions?: object
}

/**
 * 获取属性表查询请求体
 * @param layerParams 查询参数
 * @param queryOtherOptions 其他查询参数
 * @returns
 */
export const getAttributeTableQueryRequest = (
  layerParams: QueryLayerParams,
  _queryOtherOptions?: QueryOtherOptions
): AttributeTableQueryRequest => {
  // 获取查询服务对象和查询方法名
  const { queryServer, queryMethodName, queryLayerType } = getQueryServerAndMethodName(layerParams)

  // 获取查询参数
  const queryOptions: { options; updateOptions } = getQueryOptions(layerParams)

  return { queryServer, queryMethodName, queryLayerType, queryOptions }
}

/**
 * 获取查询服务对象
 * @param layerParams 查询参数
 * @returns
 */
const getQueryServerAndMethodName = layerParams => {
  const { layer } = layerParams
  // 获取父图层
  const parentLayer = layer.layer || layer
  const { type, url, headers } = parentLayer
  let queryServer
  let queryMethodName

  switch (type) {
    case LayerType.IGSMapImage:
      queryServer = new MapServer({
        url,
        headers
      })
      queryMethodName = 'queryFeatures'
      break
    case LayerType.IGSFeature:
      queryServer = new FeatureServer({
        url,
        headers
      })
      queryMethodName = 'queryFeaturesInLayers'
      break
    case LayerType.ArcGISMapImage:
      queryServer = new ArcGISMapServer({
        url,
        headers
      })
      queryMethodName = 'queryFeaturesInLayers'
      break
    default:
      break
  }

  return { queryServer, queryMethodName, queryLayerType: type }
}

/**
 * 获取查询参数
 * @param layerParams 查询参数
 * @returns
 */
const getQueryOptions = layerParams => {
  const { layer, geometry, distance, attributeFilter, fieldList } = layerParams
  // 获取图层类型
  const { type } = layer
  let queryOptions

  switch (type) {
    case SubLayerType.IGSMapImageSub:
      queryOptions = {
        options: {
          layerId: layer.id,
          geometry,
          distance,
          where: attributeFilter,
          resultOffset: 0,
          resultRecordCount: 20,
          outfields: fieldList ? fieldList.toString() : undefined
        },
        updateOptions: (options, { geometry, filter, pageNumber, pageSize }) => {
          options.geometry = geometry
          options.where = filter
          options.resultOffset = (pageNumber - 1) * pageSize
          options.resultRecordCount = pageSize
        }
      }
      break
    case SubLayerType.ArcGISMapImageSub:
      queryOptions = {
        options: {
          layerId: layer.id,
          ..._geometryToArcGISGeometry(geometry),
          distance: distance.toString(),
          where: attributeFilter,
          resultOffset: 0,
          resultRecordCount: 20,
          outfields: fieldList ? fieldList.toString() : undefined
        },
        updateOptions: (options, { geometry, filter, pageNumber, pageSize }) => {
          options = {
            ...options,
            ..._geometryToArcGISGeometry(geometry),
            where: filter,
            resultOffset: (pageNumber - 1) * pageSize,
            resultRecordCount: pageSize
          }
        }
      }
      break
    case LayerType.IGSFeature:
      queryOptions = {
        options: {
          gdbp: layer.gdbp,
          geometry,
          distance,
          page: 0,
          pageCount: 20,
          layerDefs: [{ where: attributeFilter, outfields: fieldList ? fieldList.toString() : undefined }]
        },
        updateOptions: (options, { geometry, filter, pageNumber, pageSize }) => {
          options.geometry = geometry
          options.layerDefs.where = filter
          options.page = pageNumber - 1
          options.pageCount = pageSize
        }
      }
      break
    default:
      break
  }

  /**
   *
   * @param geometry 几何转ArcGIS几何
   */
  function _geometryToArcGISGeometry(geometry) {
    let arcgisGeometry: { geometry; geometryType }
    const points = []

    switch (geometry.getType()) {
      case GeometryType.point:
        arcgisGeometry = {
          geometry: JSON.stringify({
            x: geometry.coordinates[0],
            y: geometry.coordinates[1]
          }),
          geometryType: 'esriGeometryPoint'
        }
        break
      case GeometryType.lineString:
        geometry.coordinates.forEach(coordinate => {
          points.push([coordinate[0], coordinate[1]])
        })
        arcgisGeometry = {
          geometry: JSON.stringify({
            paths: [points]
          }),
          geometryType: 'esriGeometryPolyline'
        }
        break
      case GeometryType.polygon:
        geometry.coordinates[0].forEach(coordinate => {
          points.push([coordinate[0], coordinate[1]])
        })
        arcgisGeometry = {
          geometry: JSON.stringify({
            rings: [points]
          }),
          geometryType: 'esriGeometryPolygon'
        }
        break
      case GeometryType.extent:
        arcgisGeometry = {
          geometry: JSON.stringify({
            xmin: geometry.xmin,
            ymin: geometry.ymin,
            xmax: geometry.xmax,
            ymax: geometry.ymax
          }),
          geometryType: 'esriGeometryEnvelope'
        }
        break
      case GeometryType.circle:
        arcgisGeometry = {
          geometry: JSON.stringify({
            rings: [_circleToPolygon(geometry.center[0], geometry.center[1], geometry.radius)]
          }),
          geometryType: 'esriGeometryPolygon'
        }
        break
    }

    return arcgisGeometry
  }

  function _circleToPolygon(centerX, centerY, radius, numSides = 64) {
    const coords = []
    for (let i = 0; i < numSides; i++) {
      const angle = (Math.PI * 2 * i) / numSides
      const x = centerX + radius * Math.cos(angle)
      const y = centerY + radius * Math.sin(angle)
      coords.push([x, y])
    }
    // 首尾相连
    coords.push(coords[0])

    return coords
  }

  return queryOptions
}
