import { zondy } from '@mapgis/webclient-common'
import { IGSMapImageSubLayerService } from './igs-map-image-sub-layer-service'
import { IGSFeatureLayerService } from './igs-feature-layer-service'
import { GeoJSONLayerService } from './geojson-layer-service'

const { LayerType, SubLayerType } = zondy.enum

export enum LayerGeometryType {
  point = 'point',
  line = 'line',
  polygon = 'polygon',
  null = null
}

export interface LayerField {
  name: string
  alias: string
  type: string
}

export interface LayerService {
  layer: any
  // 获取几何类型（point/line/polygon）
  getGeometryType(): Promise<LayerGeometryType>
  // 获取字段列表
  getFields(): Promise<LayerField[]>
  // 获取某字段最大最小值
  getMinMaxValue(field: string): Promise<{ min: number; max: number }>
  // 获取某个字段的所有唯一值
  getUniqueValues(field: string): Promise<any[]>
}

export function createLayerService(layer): LayerService {
  switch (layer.type) {
    case SubLayerType.IGSMapImageSub:
      return new IGSMapImageSubLayerService(layer)
    case LayerType.IGSFeature:
      return new IGSFeatureLayerService(layer)
    case LayerType.GeoJSON:
      return new GeoJSONLayerService(layer)
    default:
      throw new Error(`Unsupported layer type: ${layer}`)
  }
}
