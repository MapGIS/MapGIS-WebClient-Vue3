import type { ExportOptions, LayerField, LayerQueryOptions, LayerStatisticsOptions } from './layer-service'
import { LayerGeometryType, LayerService } from './layer-service'
import { exportLayerAttributes } from './layer-export'
import { zondy } from '@mapgis/webclient-common'

const { GeometryType, FetchMethod } = zondy.enum

export class IGSFeatureLayerService extends LayerService {
  constructor(public layer: any) {
    super(layer)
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

    if (this.layer.gdbp) {
      if (this.layer._igsVersion === '1.0') {
        // 1.0 gdbp
        // 现在没办法从layer.geometryType中获取到正确的几何类型，下面通过图层信息获取
        const layerInfo = await this.layer._resourceServer.queryGDBPInfo({
          gdbpUrl: this.layer.gdbp
        })

        switch (layerInfo.data.GeomType) {
          case 1:
            return LayerGeometryType.point
          case 2:
            return LayerGeometryType.line
          case 3:
            return LayerGeometryType.polygon
        }
      } else if (this.layer._igsVersion === '2.0') {
        // 2.0 gdbp
        // 明明layer已经处于loaded为true状态，却拿不到geometryType，没办法，只能在这里获取
        const layerInfo = await this.layer._resourceServer.queryTempDataInfo({
          method: FetchMethod.get,
          url: this.layer.gdbp
        })

        switch (layerInfo.data.geomType) {
          case 'Pnt':
            return LayerGeometryType.point
          case 'Lin':
            return LayerGeometryType.line
          case 'Reg':
            return LayerGeometryType.polygon
        }
      }
    } else {
      if (this.layer._igsVersion === '2.0') {
        // 2.0 FeatureServer
        // 明明layer已经处于loaded为true状态，却拿不到geometryType，没办法，只能在这里获取
        const layerInfo = await this.layer._featureServer.queryLayerInfo({
          layerId: `${this.layer.sublayerId}`
        })

        switch (layerInfo.data.geometryType) {
          case 'Pnt':
            return LayerGeometryType.point
          case 'Lin':
            return LayerGeometryType.line
          case 'Reg':
            return LayerGeometryType.polygon
        }
      }
    }

    return LayerGeometryType.null
  }

  async getFields(): Promise<LayerField[]> {
    if (this.layer.gdbp) {
      if (this.layer._igsVersion === '1.0') {
        // 1.0 gdbp
        // 下面是获取数据图层信息，里面也包含字段结构，但是字段类型是带有Fld开头的内容，所以为简化，这里不采用
        // const layerInfo = await this.layer._resourceServer.queryGDBPInfo({
        //   gdbpUrl: this.layer.gdbp
        // })

        // 采用要素查询的方式获取字段结构
        const queryResult = await this.layer._featureServer.queryFeaturesInLayers({
          gdbp: this.layer.gdbp,
          returnGeometry: false,
          returnAttribute: false,
          returnStyle: false,
          resultRecordCount: 1
        })

        const featureInfos = queryResult?.data?.featureInfos
        if (featureInfos && featureInfos[0]) {
          return this._fieldStructV1ToV2(featureInfos[0])
        }
      } else {
        // 2.0 gdbp
        // 对于2.0的临时数据服务，数据图层信息里面包含字段结构，所以这里直接返回
        const layerInfo = await this.layer._resourceServer.queryTempDataInfo({
          method: FetchMethod.get,
          url: this.layer.gdbp
        })

        if (layerInfo.data.fields) {
          // 2.0 FeatureServer
          // 对于2.0的要素服务，图层信息里面包含字段结构，所以这里直接返回
          return layerInfo.data.fields.map(field => {
            return {
              name: field.name,
              alias: field.alias,
              type: field.type
            }
          })
        }
      }
    } else {
      // 获取图层信息，支持1.0和2.0，但是1.0的里面不带有字段结构
      const layerInfo = await this.layer._featureServer.queryLayerInfo({
        layerId: `${this.layer.sublayerId}`
      })

      if (layerInfo.data.fields) {
        // 2.0 FeatureServer
        // 对于2.0的要素服务，图层信息里面包含字段结构，所以这里直接返回
        return layerInfo.data.fields.map(field => {
          return {
            name: field.name,
            alias: field.alias,
            type: field.type
          }
        })
      } else {
        // 1.0 mrfs
        // 由于图层信息中没有字段，所以需要借助要素查询获取字段结构
        const queryResult = await this.layer._featureServer.queryFeatures({
          layerId: `${this.layer.sublayerId}`,
          returnGeometry: true,
          returnAttribute: true,
          returnStyle: false,
          resultRecordCount: 1
        })

        const featureInfos = queryResult?.data?.featureInfos
        if (featureInfos && featureInfos[0]) {
          return this._fieldStructV1ToV2(featureInfos[0])
        }
      }
    }

    return []
  }

  async getMinMaxValue(field: string): Promise<{ min: number; max: number }> {
    const minValueResult = await this.layer.queryFeatures({
      outStatistics: [{ statisticType: 'FUNCTION_MIN', onStatisticField: field, outStatisticFieldName: field }]
    })
    const maxValueResult = await this.layer.queryFeatures({
      outStatistics: [{ statisticType: 'FUNCTION_MAX', onStatisticField: field, outStatisticFieldName: field }]
    })

    const minValue = Number(minValueResult.features[0].attributes[field])
    const maxValue = Number(maxValueResult.features[0].attributes[field])

    return {
      min: isNaN(minValue) ? 0 : minValue,
      max: isNaN(maxValue) ? 0 : maxValue
    }
  }

  async getUniqueValues(field: string): Promise<any[]> {
    const queryResult = await this.layer.queryFeatures({ returnStyle: false })
    const uniqueValues = queryResult.features.map(feature => feature.attributes[field])

    return [...new Set(uniqueValues)]
  }

  async queryFeaturesCount(options: LayerQueryOptions): Promise<number> {
    // 下面的方法只支持IGS V2a，不支持其他的，需要WebClient修复
    // const count = await this.layer.queryFeaturesCount(this._convertQueryOptions({ ...options, returnCountOnly: true }))

    // return count

    // 暂时在下面自行区分不同的版本不同的服务处理
    if (this.layer.gdbp) {
      if (this.layer._igsVersion === '1.0') {
        // 1.0 gdbp
        const queryResult = await this.layer._featureServer.queryFeaturesInLayers({
          gdbp: this.layer.gdbp,
          ...this._convertQueryOptions({ ...options, returnCountOnly: true })
        })

        return queryResult.data?.featureInfos[0].TotalCount
      } else {
        // 2.0 gdbp
        const queryResult = await this.layer._resourceServer.queryTempDataFeatures({
          url: this.layer.gdbp,
          ...this._convertQueryOptions({ ...options, returnCountOnly: true })
        })

        return queryResult.data.count
      }
    } else {
      if (this.layer._igsVersion === '1.0') {
        // 1.0 mrfs
        const queryResult = await this.layer._featureServer.queryFeatures({
          layerId: this.layer.sublayerId,
          ...this._convertQueryOptions({ ...options, returnCountOnly: true })
        })

        return queryResult.data?.featureInfos[0].TotalCount
      } else {
        const count = await this.layer.queryFeaturesCount(this._convertQueryOptions(options))

        return count
      }
    }
  }

  async queryFeatures(options: LayerQueryOptions): Promise<any> {
    const queryResult = await this.layer.queryFeatures(this._convertQueryOptions(options))

    return queryResult.features
  }

  async queryStatistics(options: LayerStatisticsOptions): Promise<any> {
    const { outStatistics, groupFields } = options
    const queryOptions = {
      outStatistics,
      groupByFieldsForStatistics: groupFields
    }

    const queryResult = await this.layer.queryFeatures(queryOptions)

    return queryResult.features
  }

  async exportAttributes(queryOptions: LayerQueryOptions, exportOptions: ExportOptions): Promise<any> {
    const queryResult = await this.layer.queryFeatures(this._convertQueryOptions(queryOptions))

    await exportLayerAttributes(this.layer, queryResult.features, exportOptions)
  }

  /**
   * 字段结构转换
   *
   * @param fieldsV1 1.0的字段结构
   * @returns 2.0的字段结构
   */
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

  /**
   * 转换查询选项
   *
   * @param options 查询选项
   * @returns 转换后的查询选项
   */
  _convertQueryOptions(options: LayerQueryOptions) {
    const { geometry, distance, attributeFilter, fieldList, returnCountOnly, pageNumber, pageSize } = options

    return {
      geometry,
      distance,
      where: attributeFilter,
      outfields: fieldList ? fieldList.toString() : undefined,
      returnCountOnly,
      resultOffset: pageNumber && pageSize && (pageNumber - 1) * pageSize,
      resultRecordCount: pageSize
    }
  }
}
