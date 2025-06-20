import type { QueryLayerParams, QueryOtherOptions } from '@mapgis/webclient-vue3-common-components'
import { zondy } from '@mapgis/webclient-common'

const { LayerType, SubLayerType } = zondy.enum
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
      queryMethodName = 'queryFeatures'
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
    case SubLayerType.ArcGISMapImageSub:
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
          options.page = pageNumber
          options.pageCount = pageSize
        }
      }
      break
    default:
      break
  }

  return queryOptions
}
