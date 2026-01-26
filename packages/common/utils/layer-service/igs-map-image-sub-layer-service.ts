import { IGSFeatureLayer } from '@mapgis/webclient-common'
import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { IGSFeatureLayerService } from './igs-feature-layer-service'
import { exportLayerAttributes } from './layer-export'

export class IGSMapImageSubLayerService extends LayerService {
  parentLayer

  igsFeatureLayerServiceV1

  constructor(public layer: any) {
    super(layer)
    this.parentLayer = layer.layer
    // 1.0的服务创建igsFeatureLayer，利用该对象上的查询方法进行接口调用
    if (this.parentLayer._igsVersion === '1.0') {
      this._createIGSFeatureLayerService()
    }
  }

  async getGeometryType(): Promise<LayerGeometryType> {
    switch (this.layer.geomType) {
      case 'Pnt':
        return LayerGeometryType.point
      case 'Lin':
        return LayerGeometryType.line
      case 'Reg':
        return LayerGeometryType.polygon
    }

    return LayerGeometryType.null
  }

  async getFields(): Promise<LayerField[]> {
    if (this.igsFeatureLayerServiceV1) {
      const queryResult = await this.igsFeatureLayerServiceV1.getFields()

      return queryResult
    }

    return this.layer.fields.map(field => {
      return {
        name: field.name,
        alias: field.alias,
        type: field.type
      }
    })
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    if (this.igsFeatureLayerServiceV1) {
      const minMaxValue = await this.igsFeatureLayerServiceV1.getMinMaxValue(field)

      return minMaxValue
    }

    const minValueOptions = {
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    }

    const maxValueOptions = {
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MAX', onStatisticField: field, outStatisticFieldName: field }]
    }

    const minValueResult = await this.parentLayer._mapServer.queryFeatures(minValueOptions)
    const maxValueResult = await this.parentLayer._mapServer.queryFeatures(maxValueOptions)
    const minValue = Number(minValueResult.data.featureSet?.features[0].attributes[field])
    const maxValue = Number(maxValueResult.data.featureSet?.features[0].attributes[field])

    return {
      min: isNaN(minValue) ? 0 : minValue,
      max: isNaN(maxValue) ? 0 : maxValue
    }
  }

  async getUniqueValues(field: string, options?: LayerQueryOptions): Promise<any[]> {
    let uniqueValues

    if (this.igsFeatureLayerServiceV1) {
      uniqueValues = await this.igsFeatureLayerServiceV1.getUniqueValues(field, options)

      return uniqueValues
    }

    const baseQueryOptions = options ? this._convertQueryOptions(options) : undefined

    const queryOptions = {
      layerId: this.layer.id,
      returnStyle: false,
      /*
       * fix(30627):【图层管理】图层样式，区图层单值专题图在前端配置后显示异常
       * 修改说明: 要素查询时，使用一值一类统计，可以获取某字段下的所有字段值
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-12-25
       */
      outStatistics: [
        { statisticType: 'FUNCTION_COUNT', onStatisticField: field, outStatisticFieldName: field + '数量统计' }
      ],
      groupByFieldsForStatistics: field
    }
    const queryResult = await this.parentLayer._mapServer.queryFeatures(
      baseQueryOptions ? { ...queryOptions, ...baseQueryOptions } : queryOptions
    )
    const features = queryResult?.data.featureSet?.features

    uniqueValues = features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    if (this.igsFeatureLayerServiceV1) {
      const queryResult = await this.igsFeatureLayerServiceV1.queryFeaturesCount({ ...options })

      return queryResult
    }

    const result = await this._queryFeaturesByMapServer({ ...options, returnCountOnly: true })

    return result?.count
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    if (this.igsFeatureLayerServiceV1) {
      const queryResult = await this.igsFeatureLayerServiceV1.queryFeatures({ ...options })

      return queryResult
    }

    const result = await this._queryFeaturesByMapServer(options)

    return result?.featureSet?.features
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    if (this.igsFeatureLayerServiceV1) {
      const queryResult = await this.igsFeatureLayerServiceV1.queryStatistics({ ...options, layerId: this.layer.id })

      return queryResult
    }

    const queryResult = await this._queryStatisticsByMapServer(options)

    return queryResult?.featureSet?.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this.queryFeatures({ ...queryOptions })

    await exportLayerAttributes(this.layer, queryResult, exportOptions)
  }

  async _queryFeaturesByMapServer(options) {
    const queryOptions = this._convertQueryOptions(options)

    const queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)

    return queryResult?.data
  }

  async _queryStatisticsByMapServer(options) {
    const { outStatistics, groupFields } = options
    const queryOptions = {
      layerId: this.layer.id,
      outStatistics,
      groupByFieldsForStatistics: groupFields
    }

    const queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)

    return queryResult.data
  }

  _createIGSFeatureLayerService() {
    const { url, mapName, headers, tokenKey, tokenValue, tokenAttachType } = this.parentLayer
    const { origin } = new URL(url)

    // 构造featureLayer对象
    const featureLayer = new IGSFeatureLayer({
      url: `${origin}/igs/rest/mrfs/docs/${mapName}`,
      sublayerId: this.layer.id,
      headers,
      tokenKey,
      tokenValue,
      tokenAttachType
    })

    this.igsFeatureLayerServiceV1 = new IGSFeatureLayerService(featureLayer)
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
      geometry,
      distance,
      returnCountOnly,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      objectIds: featureIds ? featureIds.toString() : undefined,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }
  }
}
