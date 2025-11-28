import type { ExportOptions, GroupLayerQueryOptions } from './layer-service'
import { GroupLayerService } from './layer-service'
import { saveAs } from 'file-saver'

export class IGSMapImageLayerService extends GroupLayerService {
  constructor(public layer: any) {
    super(layer)
  }

  async exportAttributes(queryOptions: GroupLayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const { geometry, distance } = queryOptions
    const { f = 'csv' } = exportOptions
    let { fileName } = exportOptions

    if (!fileName) {
      fileName = `${this.layer.title}_attributes_${Date.now()}.${f}`
    }

    const queryResult = await this.layer._mapServer.queryFeaturesInLayers({
      geometry,
      distance,
      f,
      resultRecordCount: 100000
    })

    await saveAs(queryResult, fileName)
  }

  async queryFeaturesInLayers(queryOptions: GroupLayerQueryOptions) {
    const { geometry, distance, layerDefs } = queryOptions
    const queryResult = await this.layer._mapServer.queryFeaturesInLayers({
      geometry,
      distance,
      layerDefs
    })

    return queryResult?.data?.layers || []
  }
}
