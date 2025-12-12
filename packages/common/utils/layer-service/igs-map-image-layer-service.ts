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

    // 增加responseType: 'blob'，二进制流直接返回
    // js层后续会进行调整，将返回数据统一放到queryResult.data中，等待js层调整后此处需要同步调整
    const queryResult = await this.layer._mapServer.queryFeaturesInLayers({
      geometry,
      distance,
      f,
      resultRecordCount: 100000,
      responseType: 'blob'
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
