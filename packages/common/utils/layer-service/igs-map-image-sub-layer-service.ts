import type { ExportOptions, LayerField, LayerQueryOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'

export class IGSMapImageSubLayerService extends LayerService {
  parentLayer

  constructor(public layer: any) {
    super(layer)
    this.parentLayer = layer.layer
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
    return this.layer.fields.map(field => {
      return {
        name: field.name,
        alias: field.alias,
        type: field.type
      }
    })
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    const minValueResult = await this.parentLayer._mapServer.queryFeatures({
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    })
    const maxValueResult = await this.parentLayer._mapServer.queryFeatures({
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MAX', onStatisticField: field, outStatisticFieldName: field }]
    })

    const minValue = Number(minValueResult.data.features[0].attributes[field])
    const maxValue = Number(maxValueResult.data.features[0].attributes[field])

    return {
      min: isNaN(minValue) ? 0 : minValue,
      max: isNaN(maxValue) ? 0 : maxValue
    }
  }

  async getUniqueValues(field: string): Promise<any[]> {
    const queryResult = await this.parentLayer._mapServer.queryFeatures({ layerId: this.layer.id, returnStyle: false })
    const uniqueValues = queryResult.data.features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    const queryResult = await this._queryFeatures({
      ...options,
      returnCountOnly: true
    })

    return queryResult.count
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryResult = await this._queryFeatures(options)

    return queryResult.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this._queryFeatures({ ...queryOptions })

    await exportLayerAttributes(this.layer, queryResult.features, exportOptions)
  }

  async _queryFeatures(options) {
    const { geometry, distance, attributeFilter, fieldList, returnCountOnly, pageNumber = 1, pageSize = 20 } = options

    const queryResult = await this.parentLayer._mapServer.queryFeatures({
      layerId: this.layer.id,
      geometry,
      distance,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      returnCountOnly,
      resultOffset: (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    })

    return queryResult.data
  }
}
