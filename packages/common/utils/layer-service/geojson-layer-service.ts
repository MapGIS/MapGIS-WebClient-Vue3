import { LayerGeometryType } from './layer-service'
import type { LayerField, LayerService } from './layer-service'
import { zondy } from '@mapgis/webclient-common'

const { GeometryType } = zondy.enum

export class GeoJSONLayerService implements LayerService {
  constructor(public layer: any) {
    this.layer = layer
  }

  async getGeometryType(): Promise<LayerGeometryType> {
    switch (this.layer.geometryType) {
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

  async getFields(): Promise<LayerField[]> {
    const features = this.layer._source.features
    if (!features || !Array.isArray(features)) return []

    // 收集所有字段名
    const fieldSet = new Set<string>()
    features.forEach(feature => {
      const props = feature.attributes || {}
      Object.keys(props).forEach(field => fieldSet.add(field))
    })

    // 分析每个字段的类型
    return Array.from(fieldSet).map(field => {
      // 获取首个非空值用于类型判断
      const sampleValue = features.find(f => f.attributes?.[field] !== undefined)?.attributes[field]

      // 精确数据类型判断
      const typeString = Object.prototype.toString.call(sampleValue)
      let type

      switch (typeString) {
        case '[object Number]':
          type = Number.isInteger(sampleValue) ? 'long' : 'double'
          break
        case '[object String]':
          type = 'string'
          break
        case '[object Boolean]':
          type = 'boolean'
          break
        default:
          type = 'unknown'
      }

      return {
        name: field,
        // 默认别名等于字段名
        alias: field,
        type
      }
    })
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    // 仅处理数字类型
    const numbers = this.layer._source.features.map(f => f.attributes?.[field]).filter(val => typeof val === 'number')

    if (numbers.length === 0) return { min: null, max: null }

    return {
      min: Math.min(...numbers),
      max: Math.max(...numbers)
    }
  }

  async getUniqueValues(field: string): Promise<any[]> {
    const uniqueValues = this.layer._source.features.map(f => f.attributes?.[field]).filter(val => val !== undefined)

    return [...new Set(uniqueValues)]
  }
}
