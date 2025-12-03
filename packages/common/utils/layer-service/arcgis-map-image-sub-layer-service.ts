import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'
import { zondy } from '@mapgis/webclient-common'

const { GeometryType, StatisticType } = zondy.enum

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
        type: field.type
      }
    })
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

    return queryResult.featureSet.features
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    const queryResult = await this._queryStatistics(options)

    // 统计查询时返回的featureSet中features为空数组
    return queryResult.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this._queryFeatures(queryOptions)

    await exportLayerAttributes(this.layer, queryResult.featureSet.features, exportOptions)
  }

  async _queryFeatures(options: LayerQueryOptions): Promise<any> {
    const { geometry, distance, attributeFilter, fieldList, returnCountOnly, pageNumber, pageSize } = options

    const queryResult = await this.parentLayer._mapServer.queryFeatures({
      layerId: this.layer.id,
      geometry: geometry ? this._convertGeometry(geometry) : undefined,
      distance,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      returnCountOnly,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    })

    return queryResult.data
  }

  async _queryStatistics(options) {
    const { outStatistics, groupFields } = options

    const queryOptions = {
      layerId: this.layer.id,
      outStatistics: this._outStatisticsToArcGISOutStatistics(outStatistics),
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
   * 字段统计信息转为ArcGIS字段统计信息
   * @param outStatistics igs outStatistics
   */
  _outStatisticsToArcGISOutStatistics(outStatistics) {
    return outStatistics.map(item => {
      const { statisticType } = item
      // count | sum | min | max | avg | stddev | var
      switch (statisticType) {
        case StatisticType.functionSum:
          item.statisticType = 'sum'
          break
        case StatisticType.functionMin:
          item.statisticType = 'min'
          break
        case StatisticType.functionMax:
          item.statisticType = 'max'
          break
        case StatisticType.functionAvg:
          item.statisticType = 'avg'
          break
        case StatisticType.functionStandardDeviation:
          item.statisticType = 'stddev'
          break
        case StatisticType.functionCount:
          item.statisticType = 'count'
          break
        case StatisticType.functionVariance:
          item.statisticType = 'var'
          break
        default:
          break
      }
      return item
    })
  }
}
