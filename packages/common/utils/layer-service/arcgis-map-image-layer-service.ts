import type { GroupLayerQueryOptions } from './layer-service'
import { GroupLayerService } from './layer-service'

export class ArcGISMapImageLayerService extends GroupLayerService {
  constructor(public layer: any) {
    super(layer)
  }

  async queryFeaturesInLayers(queryOptions: GroupLayerQueryOptions) {
    const { geometry, distance, layerDefs, imageDisplay } = queryOptions
    const layerIndexs = layerDefs?.map(layerDef => (layerDef as any).layerId)
    // 获取图层的范围
    const { xmin, ymin, xmax, ymax } = this.layer.extent
    const options: any = {
      geometry,
      mapExtent: `${xmin},${ymin},${xmax},${ymax}`,
      imageDisplay,
      tolerance: distance
    }

    if (layerIndexs) {
      options.layers = `visible:${layerIndexs.toString()}`
    }

    const queryResult = await this.layer._mapServer.identify(options)

    return queryResult?.data?.results || []
  }
}
