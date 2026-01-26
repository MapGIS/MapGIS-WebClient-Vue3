import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'
import { zondy } from '@mapgis/webclient-common'

const { GeometryType, OutStatisticType } = zondy.enum

// ArcGIS字段与IGS字段对应关系
const ArcGISFieldTypeToIGSFieldType = {
  esriFieldTypeString: 'string',
  esriFieldTypeDouble: 'double',
  esriFieldTypeSmallInteger: 'long',
  esriFieldTypeInteger: 'long',
  esriFieldTypeDate: 'date',
  esriFieldTypeSingle: 'short',
  // 无对应类型的不进行转换
  esriFieldTypeOID: 'esriFieldTypeOID',
  esriFieldTypeGlobalID: 'esriFieldTypeGlobalID',
  esriFieldTypeGUID: 'esriFieldTypeGUID',
  esriFieldTypeGeometry: 'esriFieldTypeGeometry',
  esriFieldTypeBlob: 'esriFieldTypeBlob',
  esriFieldTypeRaster: 'esriFieldTypeRaster',
  esriFieldTypeXML: 'esriFieldTypeXML'
}

export class ArcGISMapImageSubLayerService extends LayerService {
  parentLayer

  constructor(public layer: any) {
    super(layer)
    this.parentLayer = layer.layer
  }

  async getFields(): Promise<LayerField[]> {
    return this.layer.fields.map(field => {
      return {
        name: field.name,
        alias: field.alias,
        type: this._convertFieldsType(field.type)
      }
    })
  }

  async getUniqueValues(field: string, options?: LayerQueryOptions): Promise<any[]> {
    let queryOptions
    const baseQueryOptions = options ? this._convertQueryOptions(options) : undefined

    // ArcGIS服务不支持要素查询携带objectIds参数，如果参数携带了objectIds直接使用要素查询再过滤字段
    if (baseQueryOptions?.objectIds) {
      // 设置查询数
      const queryCount = options.featureIds.length
      baseQueryOptions.resultRecordCount = queryCount

      queryOptions = baseQueryOptions
    } else {
      // 统计参数
      const statisticsOptions = {
        layerId: this.layer.id,
        outStatistics: [
          { statisticType: 'FUNCTION_COUNT', onStatisticField: field, outStatisticFieldName: field + '数量统计' }
        ],
        groupByFieldsForStatistics: field
      }

      queryOptions = baseQueryOptions ? { ...statisticsOptions, ...baseQueryOptions } : statisticsOptions
    }

    const queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)

    const features = queryResult?.data?.featureSet?.features
    const uniqueValues = features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    const queryResult = await this._queryFeatures({
      ...options,
      pageSize: 100000,
      returnCountOnly: true
    })

    return queryResult.count
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryResult = await this._queryFeatures(options)

    return queryResult.featureSet?.features || []
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    const queryResult = await this._queryStatistics(options)

    // 统计查询时返回的featureSet中features为空数组
    return queryResult?.featureSet?.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this._queryFeatures(queryOptions)

    await exportLayerAttributes(this.layer, queryResult.featureSet.features, exportOptions)
  }

  async _queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryOptions = this._convertQueryOptions(options)
    const queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)

    if (queryResult.data?.featureSet?.fields) {
      this._convertFieldsType(queryResult.data.featureSet.fields)
    }
    return queryResult.data
  }

  async _queryStatistics(options) {
    const { outStatistics, groupFields } = options

    const queryOptions = {
      layerId: this.layer.id,
      outStatistics,
      groupByFieldsForStatistics: groupFields
    }

    const queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)

    return queryResult.data
  }

  /**
   * @param geometry 几何转换(如果是圆，要转化成多边形， arcgis不支持圆)
   */
  _convertGeometry(geometry) {
    switch (geometry.getType()) {
      case GeometryType.circle:
        return geometry.toPolygon()
      default:
        return geometry
    }
  }

  /**
   * 转换属性过滤条件为ArcGIS地图服务的属性过滤条件
   * @param attributeFilter 属性过滤条件
   * @returns ArcGIS地图服务的属性过滤条件
   */
  _convertAttributeFilter(attributeFilter) {
    // ArcGIS地图服务的属性过滤条件中'!='符号为'<>'
    return attributeFilter.replaceAll('!=', '<>')
  }

  /**
   * 转换查询选项
   *
   * @param options 查询选项
   * @returns 转换后的查询选项
   */
  _convertQueryOptions(options: LayerQueryOptions) {
    const { geometry, distance, attributeFilter, fieldList, featureIds, returnCountOnly, pageNumber, pageSize } =
      options

    return {
      layerId: this.layer.id,
      geometry: geometry ? this._convertGeometry(geometry) : undefined,
      distance,
      where: attributeFilter ? this._convertAttributeFilter(attributeFilter) : undefined,
      outFields: fieldList ? fieldList.toString() : '*',
      objectIds: featureIds ? featureIds.toString() : undefined,
      returnCountOnly,
      // 查询要素总数时resultOffset会对结果有影响
      resultOffset: returnCountOnly ? 0 : pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }
  }

  /**
   * 字段统计信息转为ArcGIS字段统计信息
   * @param outStatistics igs outStatistics
   */
  _outStatisticsToArcGISOutStatistics(outStatistics) {
    return outStatistics.map(item => {
      const { statisticType } = item
      // count | sum | min | max | avg | stddev | var
      switch (statisticType) {
        case OutStatisticType.functionSum:
          item.statisticType = 'sum'
          break
        case OutStatisticType.functionMin:
          item.statisticType = 'min'
          break
        case OutStatisticType.functionMax:
          item.statisticType = 'max'
          break
        case OutStatisticType.functionAvg:
          item.statisticType = 'avg'
          break
        case OutStatisticType.functionStandardDeviation:
          item.statisticType = 'stddev'
          break
        case OutStatisticType.functionCount:
          item.statisticType = 'count'
          break
        case OutStatisticType.functionVariance:
          item.statisticType = 'var'
          break
        default:
          break
      }
      return item
    })
  }

  /**
   * ArcGIS字段类型转为IGS字段类型
   * @param fields ArcGIS字段类型
   * @returns 转换后的字段类型
   */
  _convertFieldsType(fields) {
    if (fields instanceof Array) {
      fields.forEach(field => {
        field.type = ArcGISFieldTypeToIGSFieldType[field.type] || field.type
      })
    } else {
      return ArcGISFieldTypeToIGSFieldType[fields] || fields
    }
  }

  _cover
}
