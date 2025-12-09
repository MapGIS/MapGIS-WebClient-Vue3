import type { GroupLayerService, LayerService } from './layer-service'
import { IGSMapImageSubLayerService } from './igs-map-image-sub-layer-service'
import { IGSFeatureLayerService } from './igs-feature-layer-service'
import { GeoJSONLayerService } from './geojson-layer-service'
import { ArcGISMapImageSubLayerService } from './arcgis-map-image-sub-layer-service'
import { IGSMapImageLayerService } from './igs-map-image-layer-service'
import { IGSImageLayerService } from './igs-image-layer-service'
import { ArcGISMapImageLayerService } from './arcgis-map-image-layer-service'

import { zondy } from '@mapgis/webclient-common'

const { LayerType, SubLayerType } = zondy.enum

export * from './layer-service'

/**
 * 根据图层创建图层服务对象
 * @param layer 图层
 * @returns 图层服务对象
 */
export function createLayerService(layer): LayerService {
  switch (layer.type) {
    case SubLayerType.IGSMapImageSub:
      return new IGSMapImageSubLayerService(layer)
    case LayerType.IGSFeature:
      return new IGSFeatureLayerService(layer)
    case SubLayerType.ArcGISMapImageSub:
      return new ArcGISMapImageSubLayerService(layer)
    case LayerType.GeoJSON:
      return new GeoJSONLayerService(layer)
    case LayerType.IGSImage:
      return new IGSImageLayerService(layer)
    default:
      return null
  }
}

export function createGroupLayerService(layer): GroupLayerService {
  switch (layer.type) {
    case LayerType.IGSMapImage:
      return new IGSMapImageLayerService(layer)
    case LayerType.ArcGISMapImage:
      return new ArcGISMapImageLayerService(layer)
    default:
      return null
  }
}
