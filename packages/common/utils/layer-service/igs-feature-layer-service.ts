import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'
import { zondy } from '@mapgis/webclient-common'

const { GeometryType } = zondy.enum

export class IGSFeatureLayerService extends LayerService {
  constructor(public layer: any) {
    super(layer)
  }

  async getGeometryType(): Promise<LayerGeometryType> {
    const geometryType = this._convertGeometryType(this.layer.geometryType)

    if (geometryType === LayerGeometryType.null) {
      const queryResult = await this.layer.queryFeatures()

      if (queryResult?.geometryType) {
        return this._convertGeometryType(queryResult?.geometryType)
      }
    }

    return geometryType
  }

  async getFields(): Promise<LayerField[]> {
    const queryResult = await this.layer.queryFeatures({
      resultRecordCount: 1
    })

    return queryResult?.fields
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    const minValueResult = await this.layer.queryFeatures({
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    })
    const maxValueResult = await this.layer.queryFeatures({
      outStatistics: [{ statisticType: 'FUNCTION_MAX', onStatisticField: field, outStatisticFieldName: field }]
    })

    const minValue = Number(minValueResult.features[0].attributes[field])
    const maxValue = Number(maxValueResult.features[0].attributes[field])

    return {
      min: isNaN(minValue) ? 0 : minValue,
      max: isNaN(maxValue) ? 0 : maxValue
    }
  }

  async getUniqueValues(field: string, options?: LayerQueryOptions): Promise<any[]> {
    const baseQueryOptions = options ? this._convertQueryOptions(options) : null

    const queryOptions = {
      returnStyle: false,
      outStatistics: [
        { statisticType: 'FUNCTION_COUNT', onStatisticField: field, outStatisticFieldName: field + '数量统计' }
      ],
      groupByFieldsForStatistics: field
    }
    const queryResult = await this.layer.queryFeatures(
      baseQueryOptions ? { ...queryOptions, ...baseQueryOptions } : queryOptions
    )

    const uniqueValues = queryResult.features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    const count = await this.layer.queryFeaturesCount(this._convertQueryOptions(options))

    return count
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryResult = await this.layer.queryFeatures(this._convertQueryOptions(options))

    return queryResult.features
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    const { outStatistics, groupFields } = options
    const queryOptions = {
      outStatistics,
      groupByFieldsForStatistics: groupFields
    }

    const queryResult = await this.layer.queryFeatures(queryOptions)

    return queryResult.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this.layer.queryFeatures(this._convertQueryOptions(queryOptions))

    await exportLayerAttributes(this.layer, queryResult.features, exportOptions)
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
      geometry,
      distance,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      objectIds: featureIds ? featureIds.toString() : undefined,
      returnCountOnly,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }
  }

  /**
   * 几何类型
   *
   * @param geometryType 原始几何类型
   * @returns 转换后的几何类型
   */
  _convertGeometryType(geometryType) {
    switch (geometryType) {
      case GeometryType.point:
      case GeometryType.multiPoint:
        return LayerGeometryType.point
      case GeometryType.lineString:
      case GeometryType.multiLineString:
        return LayerGeometryType.line
      case GeometryType.polygon:
      case GeometryType.multiPolygon:
        return LayerGeometryType.polygon
    }

    return LayerGeometryType.null
  }
}
