import type {
  QueryLayerParams,
  QueryOtherOptions,
  AttributeTableQueryInfo
} from '@mapgis/webclient-vue3-common-components'
import { zondy } from '@mapgis/webclient-common'

const { LayerType, SubLayerType } = zondy.enum
const { MapServer, FeatureServer, ArcGISMapServer } = zondy.service

/**
 * 获取属性表查询信息
 * @param layerParams 查询参数
 * @param queryOtherOptions 其他查询参数
 * @returns
 */
export const getAttributeTableQueryInfo = (
  layerParams: QueryLayerParams,
  queryOtherOptions?: QueryOtherOptions
): AttributeTableQueryInfo => {
  const { sublayers } = layerParams

  // 获取图层名
  let queryInfo: AttributeTableQueryInfo
  // 判断是否有sublayers
  if (sublayers && sublayers.length) {
    const children = []
    sublayers.forEach(sublayer => {
      // @ts-ignore
      const { title } = sublayer
      // 获取查询服务对象和查询方法名
      const { queryServer, queryMethodName, queryLayerType } = getQueryServerAndMethodName(layerParams)

      // 获取查询参数
      const queryOptions = getQueryOptions(layerParams)

      const querySublayerInfo = { queryServer, queryMethodName, queryLayerType, queryOptions }
      children.push(querySublayerInfo)
    })
    queryInfo = {
      children
    }
  } else {
    // 获取查询服务对象和查询方法名
    const { queryServer, queryMethodName, queryLayerType } = getQueryServerAndMethodName(layerParams)

    // 获取查询参数
    const queryOptions = getQueryOptions(layerParams)

    queryInfo = { queryServer, queryMethodName, queryLayerType, queryOptions }
  }

  if (queryOtherOptions) {
  }
  return queryInfo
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
        layerId: layer.id,
        geometry,
        distance,
        where: attributeFilter,
        resultOffset: 1,
        resultRecordCount: 20,
        outfields: fieldList ? fieldList.toString() : undefined
      }
      break
    case LayerType.IGSFeature:
      queryOptions = {
        gdbp: layer.gdbp,
        geometry,
        distance,
        page: 1,
        pageCount: 20,
        layerDefs: [{ where: attributeFilter, outfields: fieldList ? fieldList.toString() : undefined }]
      }
      break
    default:
      break
  }
  return queryOptions
}
