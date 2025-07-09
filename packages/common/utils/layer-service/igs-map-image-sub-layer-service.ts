import { LayerGeometryType } from './layer-service'
import type { LayerField, LayerService } from './layer-service'
import { zondy } from '@mapgis/webclient-common'

const { MapServer } = zondy.service

export class IGSMapImageSubLayerService implements LayerService {
  mapServer

  constructor(public layer: any) {
    const parentLayer = layer.layer
    const { url, headers, tokenKey, tokenValue } = parentLayer

    this.layer = layer
    this.mapServer = new MapServer({ url, headers, tokenKey, tokenValue })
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
    const minValueResult = await this.mapServer.queryFeatures({
      layerId: this.layer.id,
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    })
    const maxValueResult = await this.mapServer.queryFeatures({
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
    const queryResult = await this.mapServer.queryFeatures({ layerId: this.layer.id, returnStyle: false })
    const uniqueValues = queryResult.data.features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }
}
