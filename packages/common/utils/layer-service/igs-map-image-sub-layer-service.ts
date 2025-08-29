import { IGSFeatureLayer } from '@mapgis/webclient-common'
import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'

export class IGSMapImageSubLayerService extends LayerService {
  parentLayer

  igsFeatureLayer

  constructor(public layer: any) {
    super(layer)
    this.parentLayer = layer.layer
    // 1.0的服务创建igsFeatureLayer，利用该对象上的查询方法进行接口调用
    if (this.parentLayer._igsVersion === '1.0') {
      this._createIGSFeatureLayer()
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
    if (this.parentLayer._igsVersion === '1.0') {
      const queryResult = await this.igsFeatureLayer._featureServer.queryFeatures({
        layerId: this.layer.id,
        returnGeometry: true,
        returnAttribute: true,
        returnStyle: false,
        resultRecordCount: 1
      })

      const featureInfos = queryResult?.data?.featureInfos
      if (featureInfos && featureInfos[0]) {
        return this._fieldStructV1ToV2(featureInfos[0])
      }
      return []
    } else {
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

    if (this.parentLayer._igsVersion === '1.0') {
      minValueResult = await this.igsFeatureLayer.queryFeatures(minValueOptions)
      maxValueResult = await this.igsFeatureLayer.queryFeatures(maxValueOptions)
      minValue = Number(minValueResult.features[0].attributes[field])
      maxValue = Number(maxValueResult.features[0].attributes[field])
    } else {
      minValueResult = await this.parentLayer._mapServer.queryFeatures(minValueOptions)
      maxValueResult = await this.parentLayer._mapServer.queryFeatures(maxValueOptions)
      minValue = Number(minValueResult.data.features[0].attributes[field])
      maxValue = Number(maxValueResult.data.features[0].attributes[field])
    }

    return {
      min: isNaN(minValue) ? 0 : minValue,
      max: isNaN(maxValue) ? 0 : maxValue
    }
  }

  async getUniqueValues(field: string): Promise<any[]> {
    let queryResult, uniqueValues

    const queryOptions = { layerId: this.layer.id, returnStyle: false }
    if (this.parentLayer._igsVersion === '1.0') {
      queryResult = await this.igsFeatureLayer.queryFeatures(queryOptions)
      uniqueValues = queryResult.features.map(feature => feature.attributes[field])
    } else {
      queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)
      uniqueValues = queryResult.data.features.map(feature => feature.attributes[field])
    }

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    const queryResult = await this._queryFeatures({
      ...options,
      returnCountOnly: true
    })

    return this.parentLayer._igsVersion === '1.0' ? queryResult.featureInfos[0].TotalCount : queryResult.count
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryResult = await this._queryFeatures(options)

    return queryResult.features
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    const queryResult = await this._queryStatistics(options)

    return queryResult.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this._queryFeatures({ ...queryOptions })

    await exportLayerAttributes(this.layer, queryResult.features, exportOptions)
  }

  async _queryFeatures(options) {
    const { geometry, distance, attributeFilter, fieldList, returnCountOnly, pageNumber, pageSize } = options

    let queryResult
    const queryOptions = {
      layerId: this.layer.id,
      geometry,
      distance,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      returnCountOnly,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }
    if (this.parentLayer._igsVersion === '1.0') {
      if (returnCountOnly) {
        queryResult = await this.igsFeatureLayer._featureServer.queryFeatures(queryOptions)
      } else {
        queryResult = await this.igsFeatureLayer.queryFeatures(queryOptions)
        return queryResult
      }
    } else {
      queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)
    }
    return queryResult.data
  }

  async _queryStatistics(options) {
    const { outStatistics, groupFields } = options

    let queryResult
    const queryOptions = {
      layerId: this.layer.id,
      outStatistics,
      groupByFieldsForStatistics: groupFields
    }
    if (this.parentLayer._igsVersion === '1.0') {
      queryResult = await this.igsFeatureLayer.queryFeatures(queryOptions)
      return queryResult
    } else {
      queryResult = await this.parentLayer._mapServer.queryFeatures(queryOptions)
    }
    return queryResult.data
  }

  _createIGSFeatureLayer() {
    const { url, mapName, headers, tokenKey, tokenValue, tokenAttachType } = this.parentLayer
    const { origin } = new URL(url)
    // 构造featureLayer对象直接使用featureServer
    this.igsFeatureLayer = new IGSFeatureLayer({
      url: `${origin}/igs/rest/mrfs/docs/${mapName}`,
      headers,
      tokenKey,
      tokenValue,
      tokenAttachType
    })
  }

  _fieldStructV1ToV2(fieldsV1) {
    const { FldAlias, FldName, FldType } = fieldsV1
    const fields = []

    FldName.forEach((_fld, index) => {
      fields.push({
        name: FldName[index],
        alias: FldAlias[index],
        type: FldType[index]
      })
    })

    return fields
  }
}
