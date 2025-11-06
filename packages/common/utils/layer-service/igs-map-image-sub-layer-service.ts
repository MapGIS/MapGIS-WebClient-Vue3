import { IGSFeatureLayer } from '@mapgis/webclient-common'
import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { IGSFeatureLayerService } from './igs-feature-layer-service'
import { exportLayerAttributes } from './layer-export'

export class IGSMapImageSubLayerService extends LayerService {
  parentLayer

  igsFeatureLayerService

  constructor(public layer: any) {
    super(layer)
    this.parentLayer = layer.layer
    // 1.0的服务创建igsFeatureLayer，利用该对象上的查询方法进行接口调用
    if (this.parentLayer._igsVersion === '1.0') {
      this._createIGSFeatureService()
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
    if (this.igsFeatureLayerService) {
      // 处理igs1.0
      const queryResult = await this.igsFeatureLayerService.getFields(this.layer.id)
      return queryResult
    } else {
      // 处理igs2.0
      return this.layer.fields.map(field => {
        return {
          name: field.name,
          alias: field.alias,
          type: field.type
        }
      })
    }
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    const minValueOptions = {
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    }

    const maxValueOptions = {
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MAX', onStatisticField: field, outStatisticFieldName: field }]
    }

    let minValueResult, maxValueResult, minValue, maxValue

    if (this.igsFeatureLayerService) {
      const queryResult = await this.igsFeatureLayerService.getMinMaxValue(field, this.layer.id)
      return queryResult
    } else {
      minValueResult = await this.parentLayer._mapServer.queryFeatures(minValueOptions)
      maxValueResult = await this.parentLayer._mapServer.queryFeatures(maxValueOptions)
      minValue = Number(minValueResult.data.featureSet?.features[0].attributes[field])
      maxValue = Number(maxValueResult.data.featureSet?.features[0].attributes[field])

      return {
        min: isNaN(minValue) ? 0 : minValue,
        max: isNaN(maxValue) ? 0 : maxValue
      }
    }
  }

  async getUniqueValues(field: string): Promise<any[]> {
    let queryResult, uniqueValues

    const queryOptions = { layerId: this.layer.id, returnStyle: false }
    if (this.igsFeatureLayerService) {
      uniqueValues = await this.igsFeatureLayerService.getUniqueValues(field, this.layer.id)
      return uniqueValues
    } else {
      queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)
      const features = queryResult?.data.featureSet?.features
      uniqueValues = features.map(feature => feature.attributes[field])
      return [...new Set(uniqueValues)]
    }
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    if (this.igsFeatureLayerService) {
      const queryResult = await this.igsFeatureLayerService.queryFeaturesCount({ ...options, layerId: this.layer.id })

      return queryResult
    } else {
      const result = await this._queryFeaturesByMapServer({ ...options, returnCountOnly: true })
      return result?.count
    }
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    if (this.igsFeatureLayerService) {
      const queryResult = await this.igsFeatureLayerService.queryFeatures({ ...options, layerId: this.layer.id })

      return queryResult
    } else {
      const result = await this._queryFeaturesByMapServer(options)
      return result?.featureSet?.features
    }
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    if (this.igsFeatureLayerService) {
      const queryResult = await this.igsFeatureLayerService.queryStatistics({ ...options, layerId: this.layer.id })

      return queryResult
    } else {
      const queryResult = await this._queryStatisticsByMapServer(options)

      return queryResult?.featureSet?.features
    }
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this.queryFeatures({ ...queryOptions })

    await exportLayerAttributes(this.layer, queryResult, exportOptions)
  }

  async _queryFeaturesByMapServer(options) {
    const { geometry, distance, attributeFilter, fieldList, returnCountOnly, pageNumber, pageSize } = options

    const queryOptions = {
      layerId: this.layer.id,
      geometry,
      distance,
      returnCountOnly,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }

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

  _createIGSFeatureService() {
    const { url, mapName, headers, tokenKey, tokenValue, tokenAttachType } = this.parentLayer
    const { origin } = new URL(url)
    // 构造featureLayer对象直接使用featureServer
    const featureLayer = new IGSFeatureLayer({
      url: `${origin}/igs/rest/mrfs/docs/${mapName}`,
      headers,
      tokenKey,
      tokenValue,
      tokenAttachType
    })
    this.igsFeatureLayerService = new IGSFeatureLayerService(featureLayer)
  }
}
