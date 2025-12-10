import type { ImageLayerQueryOptions } from './layer-service'
import { LayerService } from './layer-service'

export class IGSImageLayerService extends LayerService {
  constructor(public layer: any) {
    super(layer)
  }

  async getRasterValue(queryOptions: ImageLayerQueryOptions) {
    const { x, y } = queryOptions
    const queryResult = await this.layer._imageServer.getRasterValue({
      x: Number(x),
      y: Number(y)
    })

    return queryResult.data
  }
}
